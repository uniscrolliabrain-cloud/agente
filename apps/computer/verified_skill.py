"""Execute only the exact pinned Git blob bytes, never reopen the workspace path."""
import hashlib
import json
import os
import re
import stat
import sys

MAX_SCRIPT = 256 * 1024
DIR_FLAGS = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW


def verified_bytes(root, relative, expected):
    if not isinstance(relative, str) or not re.fullmatch(r"[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*/[a-zA-Z0-9_-]+\.py", relative):
        raise ValueError("Invalid skill path")
    if not isinstance(expected, str) or not re.fullmatch(r"[a-f0-9]{40}", expected):
        raise ValueError("Invalid blob pin")
    directory = os.open(root, DIR_FLAGS)
    try:
        parts = relative.split("/")
        for part in parts[:-1]:
            child = os.open(part, DIR_FLAGS, dir_fd=directory)
            os.close(directory)
            directory = child
        fd = os.open(parts[-1], os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=directory)
        with os.fdopen(fd, "rb") as source:
            if not stat.S_ISREG(os.fstat(source.fileno()).st_mode):
                raise ValueError("Skill must be a regular file")
            data = source.read(MAX_SCRIPT + 1)
        if len(data) > MAX_SCRIPT:
            raise ValueError("Skill exceeds size limit")
        blob = hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()
        if blob != expected:
            raise ValueError("Skill blob mismatch")
        return data
    finally:
        os.close(directory)


def main():
    # Pin and argv originate from the trusted package, not the skill input.
    relative, expected = sys.argv[1:3]
    data = verified_bytes("/workspace/skills", relative, expected)
    # Compile the exact checked bytes. No workspace imports (Python -I).
    sys.argv = ["/workspace/skills/" + relative] + sys.argv[3:]
    code = compile(data, sys.argv[0], "exec")
    exec(code, {"__name__": "__main__", "__file__": sys.argv[0], "__package__": None})


if __name__ == "__main__":
    main()
