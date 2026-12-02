# Implementation split

Use one boundary per spec. Split ranking policy from its API, ballot transactions from their form, and each page from its API. Bootstrap the approved dashboard through its typed props first. Connect it to authenticated reads and Socket.IO once those are available. Keep setup configuration under one organizer feature with separately addressable pages. Reserve all multi-browser application tests for the e2e suite.

The [spec index](../../specs/README.md) maps boundaries and waves.
