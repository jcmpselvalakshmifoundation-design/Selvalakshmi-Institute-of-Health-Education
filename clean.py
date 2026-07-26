with open("src/pages/Dashboard.tsx", "r") as f:
    lines = f.readlines()

new_lines = []
for line in lines:
    if line.startswith("import ReactPlayer"):
        if not any(l.startswith("import ReactPlayer") for l in new_lines):
            new_lines.append(line)
    elif line.startswith("import Hls"):
        if not any(l.startswith("import Hls") for l in new_lines):
            new_lines.append(line)
    elif line.startswith("if (typeof window !== \"undefined\") {") or line.startswith("  window.Hls = Hls;") or line.startswith("}"):
        if line.strip() == "}":
            if new_lines[-1].startswith("  window.Hls = Hls;"):
                new_lines.append(line)
            else:
                new_lines.append(line)
        else:
             if not line in new_lines:
                new_lines.append(line)
    else:
        new_lines.append(line)

with open("src/pages/Dashboard.tsx", "w") as f:
    f.writelines(new_lines)
