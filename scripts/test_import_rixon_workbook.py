from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
import unittest
from xml.etree import ElementTree
from zipfile import ZipFile


imports = runpy.run_path(str(Path(__file__).with_name("import-rixon-workbook.py")))
sheet_ns = imports["NS"]["sheet"]
relationship_id = imports["RELATIONSHIP_ID"]
tag = lambda name: f"{{{sheet_ns}}}{name}"
ReadError = imports["WorkbookError"]
read_workbook = imports["read_workbook"]


def worksheet(columns, rows):
    sheet = ElementTree.Element(tag("worksheet"))
    data = ElementTree.SubElement(sheet, tag("sheetData"))
    for number, values in enumerate([("Registration export",), columns, *rows], 1):
        row = ElementTree.SubElement(data, tag("row"), {"r": str(number)})
        for index, value in enumerate(values):
            reference = chr(ord("A") + index) + str(number)
            cell = ElementTree.SubElement(row, tag("c"), {"r": reference, "t": "inlineStr"})
            text = ElementTree.SubElement(ElementTree.SubElement(cell, tag("is")), tag("t"))
            text.text = value
    return ElementTree.tostring(sheet)


def build_workbook(path, roster_rows, business_rows):
    book = ElementTree.Element(tag("workbook"))
    sheets = ElementTree.SubElement(book, tag("sheets"))
    links = ElementTree.Element("Relationships")
    models = tuple(imports["BUSINESS_COLUMNS"])
    inputs = [
        ("Registration Roster", imports["REGISTRATION_COLUMNS"], roster_rows),
        ("Startup Business Models", ("ID", "Startup / Project Name", "Track", *models), business_rows),
        ("Summary & Analytics", ("Other",), []),
    ]
    with ZipFile(path, "w") as output:
        for index, (name, columns, rows) in enumerate(inputs, 1):
            relation = f"rId{index}"
            target = f"worksheets/sheet{index}.xml"
            ElementTree.SubElement(sheets, tag("sheet"), {"name": name, relationship_id: relation})
            ElementTree.SubElement(links, "Relationship", {"Id": relation, "Target": target})
            output.writestr("xl/" + target, worksheet(columns, rows))
        output.writestr("xl/workbook.xml", ElementTree.tostring(book))
        output.writestr("xl/_rels/workbook.xml.rels", ElementTree.tostring(links))


def registration(entry_id, name, size, notes):
    return (
        entry_id, name, "Software", size, "Alex Example", "00123", "alex@example.test",
        "03001234567", "Computer science", "6", notes,
    )


def business(entry_id, name, track="Software"):
    return (entry_id, name, track, *("Example details" for _ in imports["BUSINESS_COLUMNS"]))


class WorkbookParserTest(unittest.TestCase):
    def test_joins_by_id_and_preserves_private_member_notes(self):
        with TemporaryDirectory() as directory:
            filename = Path(directory) / "roster.xlsx"
            build_workbook(filename, [
                registration("20", "Atlas", "2 members", "Sam Example (00124)"),
                registration("3", "Maple", "1 member", "Casey Example (00211)"),
            ], [business("3", "Maple"), business("20", "Atlas")])
            rows = read_workbook(filename)
        self.assertEqual([row["registrationEntryId"] for row in rows], ["3", "20"])
        self.assertEqual([row["pitchOrder"] for row in rows], [1, 2])
        self.assertEqual(rows[0]["members"], [])
        self.assertEqual(rows[0]["legacyMemberNotes"], "Casey Example (00211)")
        self.assertEqual(rows[1]["members"], [{"name": "Sam Example", "sap": "00124", "email": None}])
        self.assertEqual(rows[1]["registration"]["leadPhone"], "03001234567")
        self.assertEqual(len(rows[1]["businessModel"]), 11)

    def test_rejects_mismatched_tracks_and_unmatched_ids(self):
        with TemporaryDirectory() as directory:
            filename = Path(directory) / "roster.xlsx"
            rows = [registration("3", "Maple", "1 member", "")]
            build_workbook(filename, rows, [business("3", "Maple", "Hardware")])
            with self.assertRaisesRegex(ReadError, "project name and track must match"):
                read_workbook(filename)
            build_workbook(filename, rows, [business("4", "Maple")])
            with self.assertRaisesRegex(ReadError, "unmatched entry IDs"):
                read_workbook(filename)


if __name__ == "__main__":
    unittest.main()
