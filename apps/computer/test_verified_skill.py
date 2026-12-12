import hashlib
import pathlib
import tempfile
import unittest
from verified_skill import verified_bytes

def pin(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

class VerifiedSkillTest(unittest.TestCase):
    def test_exact_snapshot_and_replacement(self):
        with tempfile.TemporaryDirectory() as root:
            directory = pathlib.Path(root) / "skill"
            directory.mkdir()
            script = directory / "main.py"
            original = b"print('original')"
            script.write_bytes(original)
            snapshot = verified_bytes(root, "skill/main.py", pin(original))
            script.write_bytes(b"raise RuntimeError('replacement')")
            self.assertEqual(snapshot, original)
            with self.assertRaises(ValueError):
                verified_bytes(root, "skill/main.py", pin(original))

    def test_symlinks_and_escape(self):
        with tempfile.TemporaryDirectory() as root, tempfile.TemporaryDirectory() as foreign:
            outside = pathlib.Path(foreign) / "main.py"
            data = b"print('outside')"
            outside.write_bytes(data)
            directory = pathlib.Path(root) / "skill"
            directory.mkdir()
            (directory / "main.py").symlink_to(outside)
            (pathlib.Path(root) / "alias").symlink_to(foreign, target_is_directory=True)
            for relative in ("skill/main.py", "alias/main.py", "../main.py"):
                with self.subTest(relative=relative):
                    with self.assertRaises((ValueError, OSError)):
                        verified_bytes(root, relative, pin(data))

if __name__ == "__main__":
    unittest.main()
