import unittest

from main import verify_evidence, verify_quote
from schemas import AnalyzeResponse, EvidenceItem, UnclearItem


class VerifyEvidenceTests(unittest.TestCase):
    def test_quote_verification_normalizes_whitespace_only(self):
        source = "Build 3 pages quickly."

        self.assertTrue(verify_quote(source, "3  pages"))
        self.assertFalse(verify_quote(source, "3 Pages"))
        self.assertFalse(verify_quote(source, ""))

    def test_unverified_claims_are_not_returned_as_confirmed(self):
        result = AnalyzeResponse(
            summary="Review",
            confirmed=[EvidenceItem(text="Four pages", quote="4 pages")],
            unclear=[UnclearItem(text="Deadline", quote="next week", reason="Vague date.")],
            deliverables=[EvidenceItem(text="Dashboard", quote="dashboard")],
        )

        checked = verify_evidence(result, "Build 3 pages quickly.")

        self.assertEqual(checked.confirmed, [])
        self.assertEqual(len(checked.unclear), 2)
        self.assertTrue(all(not item.quote for item in checked.unclear))
        self.assertIn("could be verified", checked.unclear[0].reason)
        self.assertEqual(
            checked.missing,
            ["Confirm whether this is a deliverable: Dashboard"],
        )

    def test_verified_quotes_are_preserved(self):
        result = AnalyzeResponse(
            summary="Review",
            confirmed=[EvidenceItem(text="Three pages", quote="3 pages")],
            unclear=[UnclearItem(text="Vague timing", quote="quickly", reason="No date.")],
            deliverables=[EvidenceItem(text="Contact form", quote="contact form")],
        )

        checked = verify_evidence(result, "Build 3 pages quickly and include a contact form.")

        self.assertEqual(checked.confirmed, result.confirmed)
        self.assertEqual(checked.unclear, result.unclear)
        self.assertEqual(checked.deliverables, result.deliverables)


if __name__ == "__main__":
    unittest.main()
