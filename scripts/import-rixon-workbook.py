#!/usr/bin/env python3
"""Read the RIXON workbook and hand its validated roster to the local import command."""

import argparse
import json
from pathlib import Path
import posixpath
import re
import subprocess
import sys
from xml.etree import ElementTree
from zipfile import BadZipFile, ZipFile


NS = {"sheet": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
RELATIONSHIP_ID = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"
ROSTER_SHEET = "Registration Roster"
BUSINESS_SHEET = "Startup Business Models"
REGISTRATION_COLUMNS = (
    "Entry ID",
    "Startup / Project Name",
    "Selected Track",
    "Team Size",
    "Team Lead Name",
    "SAP ID / Reg No.",
    "Lead Email Address",
    "WhatsApp / Phone",
    "Degree Program",
    "Semester",
    "Additional Team Members & Contact Info",
)
BUSINESS_COLUMNS = {
    "Customer Pain Point": "customerPainPoint",
    "Target End User Profile": "targetEndUserProfile",
    "Economic Buyer": "economicBuyer",
    "Beachhead Market Segment": "beachheadMarketSegment",
    "As-Is State (Status Quo)": "asIsState",
    "Proposed Solution (To-Be)": "proposedSolution",
    "Key Measurable Improvement": "keyMeasurableImprovement",
    "Primary Monetization Model": "primaryMonetizationModel",
    "Pricing & Value Capture Details": "pricingAndValueCapture",
    "Core Capability / Secret Sauce": "coreCapability",
    "Competitors & Status-Quo Alternatives": "competitorsAndAlternatives",
}
MEMBER_NOTES = REGISTRATION_COLUMNS[-1]
EMPTY_MEMBER_NOTE = {"", "none", "no", "n/a", "na", "not applicable", "-", "—"}


class WorkbookError(ValueError):
    """A workbook error safe to show without individual registration data."""


def normalized(value):
    return " ".join(value.casefold().split())


def text_content(element):
    return "".join(node.text or "" for node in element.findall(".//sheet:t", NS))


def sheet_rows(book, target, shared_strings):
    sheet = ElementTree.fromstring(book.read(target))
    for row in sheet.findall("sheet:sheetData/sheet:row", NS):
        values = {}
        for cell in row.findall("sheet:c", NS):
            column = re.match(r"[A-Z]+", cell.attrib["r"])
            if column is None:
                raise WorkbookError("A worksheet contains an invalid cell reference.")
            cell_type = cell.get("t")
            value = cell.findtext("sheet:v", default="", namespaces=NS)
            if cell_type == "s" and value:
                index = int(value)
                if not 0 <= index < len(shared_strings):
                    raise WorkbookError("A worksheet contains an invalid shared string.")
                value = shared_strings[index]
            elif cell_type == "inlineStr":
                value = text_content(cell)
            values[column[0]] = value.strip()
        yield int(row.attrib["r"]), values


def read_table(book, target, sheet_name, id_column, columns, shared_strings):
    names = {normalized(value): value for value in columns}
    header = None
    entries = {}
    for row_number, values in sheet_rows(book, target, shared_strings):
        if not any(values.values()):
            continue
        if header is None:
            if normalized(id_column) not in {normalized(value) for value in values.values()}:
                continue
            recognized = [(column, names[normalized(value)]) for column, value in values.items() if normalized(value) in names]
            header = dict(recognized)
            labels = set(header.values())
            if len(labels) != len(header) or labels != set(columns):
                raise WorkbookError(f"{sheet_name}, row {row_number}: check the required column headers.")
            continue
        entry = {label: values.get(column, "") for column, label in header.items()}
        for label, value in entry.items():
            if not value and label != MEMBER_NOTES:
                raise WorkbookError(f"{sheet_name}, row {row_number}: {label} is required.")
        value = entry[id_column]
        if re.fullmatch(r"[0-9]+", value) is None or int(value) < 1:
            raise WorkbookError(f"{sheet_name}, row {row_number}: {id_column} must be a positive whole number.")
        key = int(value)
        if key in entries:
            raise WorkbookError(f"{sheet_name}, row {row_number}: duplicate {id_column}.")
        entries[key] = (row_number, entry)
    if header is None or not entries:
        raise WorkbookError(f"{sheet_name}: no entries found beneath the required headers.")
    return entries


def additional_members(notes, lead, lead_sap, team_size):
    if team_size == 1 or normalized(notes) in EMPTY_MEMBER_NOTE:
        return []
    members = []
    names = {normalized(lead)}
    for value in re.split(r"[,;\n]", notes):
        match = re.fullmatch(r"(?P<name>[^()\d]+?)(?:\s*\((?P<parenthesized>[0-9]+)\)|\s+(?P<trailing>[0-9]+))?", value.strip())
        if match is None:
            continue
        name = " ".join(match["name"].split())
        if (
            not name or len(name) > 100 or not name[0].isalpha()
            or any(not (character.isalpha() or character in " .'-’") for character in name)
            or normalized(name) in names | EMPTY_MEMBER_NOTE
        ):
            continue
        raw_sap = match["parenthesized"] or match["trailing"]
        sap = raw_sap if raw_sap is not None and len(raw_sap) == 5 else None
        if sap is not None and sap == lead_sap:
            continue
        names.add(normalized(name))
        members.append({"name": name, "sap": sap, "email": None})
    return members


def read_workbook(path):
    with ZipFile(path) as book:
        layout = ElementTree.fromstring(book.read("xl/workbook.xml"))
        links = ElementTree.fromstring(book.read("xl/_rels/workbook.xml.rels"))
        targets = {link.attrib["Id"]: link.attrib["Target"] for link in links if "Target" in link.attrib}
        locations = {}
        for sheet in layout.findall("sheet:sheets/sheet:sheet", NS):
            name = sheet.attrib["name"]
            if name in {ROSTER_SHEET, BUSINESS_SHEET}:
                target = targets[sheet.attrib[RELATIONSHIP_ID]]
                locations[name] = target.lstrip("/") if target.startswith("/") else posixpath.normpath(posixpath.join("xl", target))
        for name in (ROSTER_SHEET, BUSINESS_SHEET):
            if name not in locations:
                raise WorkbookError(f"The workbook is missing its {name} sheet.")
        strings = []
        if "xl/sharedStrings.xml" in book.namelist():
            strings = [text_content(item) for item in ElementTree.fromstring(book.read("xl/sharedStrings.xml"))]
        roster = read_table(book, locations[ROSTER_SHEET], ROSTER_SHEET, "Entry ID", REGISTRATION_COLUMNS, strings)
        business = read_table(book, locations[BUSINESS_SHEET], BUSINESS_SHEET, "ID", ("ID", "Startup / Project Name", "Track", *BUSINESS_COLUMNS), strings)

    if roster.keys() != business.keys():
        raise WorkbookError(
            f"The two sheets have unmatched entry IDs ({len(roster.keys() - business.keys())} roster only, "
            f"{len(business.keys() - roster.keys())} business only)."
        )
    if len(roster) > 500:
        raise WorkbookError("The workbook contains more than 500 entries.")
    teams = []
    for pitch_order, key in enumerate(sorted(roster), start=1):
        row_number, entry = roster[key]
        _, model = business[key]
        project = entry["Startup / Project Name"]
        track = entry["Selected Track"]
        if normalized(project) != normalized(model["Startup / Project Name"]) or normalized(track) != normalized(model["Track"]):
            raise WorkbookError(f"{ROSTER_SHEET}, row {row_number}: the project name and track must match the business model sheet.")
        size = re.fullmatch(r"([0-9]+)(?:\s+\w+)?", entry["Team Size"])
        if size is None or int(size[1]) < 1:
            raise WorkbookError(f"{ROSTER_SHEET}, row {row_number}: Team Size must begin with a positive whole number.")
        team_size = int(size[1])
        lead = entry["Team Lead Name"]
        lead_sap = entry["SAP ID / Reg No."]
        notes = entry[MEMBER_NOTES]
        if not notes and team_size > 1:
            raise WorkbookError(f"{ROSTER_SHEET}, row {row_number}: {MEMBER_NOTES} is required for teams with additional members.")
        teams.append({
            "name": project,
            "project": project,
            "teamLead": lead,
            "pitchOrder": pitch_order,
            "registrationEntryId": entry["Entry ID"],
            "registration": {
                "track": track,
                "teamSize": team_size,
                "leadSap": lead_sap,
                "leadEmail": entry["Lead Email Address"],
                "leadPhone": entry["WhatsApp / Phone"],
                "degreeProgram": entry["Degree Program"],
                "semester": entry["Semester"],
            },
            "businessModel": {key: model[label] for label, key in BUSINESS_COLUMNS.items()},
            "members": additional_members(notes, lead, lead_sap, team_size),
            "legacyMemberNotes": notes or None,
        })
    return teams


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("workbook", type=Path)
    parser.add_argument("--event", metavar="ID", help="Choose the target Setup event by ID.")
    parser.add_argument("--apply", action="store_true", help="Commit the roster to the selected event.")
    arguments = parser.parse_args()
    if arguments.apply and not arguments.event:
        parser.error("--apply requires --event ID")
    try:
        teams = read_workbook(arguments.workbook)
    except WorkbookError as error:
        print(str(error), file=sys.stderr)
        return 1
    except (OSError, BadZipFile, ElementTree.ParseError, KeyError, ValueError, IndexError):
        print("The registration workbook could not be read. Check that it is a valid .xlsx file.", file=sys.stderr)
        return 1
    command = ["npm", "exec", "--workspace", "@pitchrank/api", "--", "tsx", "src/features/configuration/workbook-import-cli.ts"]
    if arguments.event:
        command.extend(["--event", arguments.event])
    if arguments.apply:
        command.append("--apply")
    try:
        return subprocess.run(
            command,
            input=json.dumps(teams, ensure_ascii=False),
            encoding="utf-8",
            cwd=Path(__file__).resolve().parent.parent,
            check=False,
        ).returncode
    except OSError:
        print("The local npm command could not be started.", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
