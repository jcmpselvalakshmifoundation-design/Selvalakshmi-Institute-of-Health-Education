import re

with open("src/pages/Register.tsx", "r") as f:
    content = f.read()

# 1. Add imports
if 'import ReactPlayer from "react-player";' not in content:
    content = content.replace('import React, { useState, useEffect } from "react";', 'import React, { useState, useEffect } from "react";\nimport ReactPlayer from "react-player";\nimport Hls from "hls.js";\nif (typeof window !== "undefined") {\n  window.Hls = Hls;\n}')

# 2. Add states and effect
if 'const [isPlaying, setIsPlaying] = useState(false);' not in content:
    states_str = """  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    courseId: "",
    address: "",
    place: "",
    country: "India",
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!isPlaying || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsExpired(true);
          setIsPlaying(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, timeLeft]);
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };
"""
    content = content.replace("""  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    courseId: "",
    address: "",
    place: "",
    country: "India",
  });""", states_str)

with open("src/pages/Register.tsx", "w") as f:
    f.write(content)
