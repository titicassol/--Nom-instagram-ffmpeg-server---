import express from "express";
import multer from "multer";
import { exec } from "child_process";
import path from "path";
import fs from "fs";

const app = express();
const upload = multer({ dest: "uploads/" });

app.post("/merge", upload.fields([{ name: "video" }, { name: "music" }]), (req, res) => {
  const videoPath = req.files.video[0].path;
  const musicPath = req.files.music[0].path;
  const outputPath = `merged_${Date.now()}.mp4`;

  const command = `ffmpeg -i ${videoPath} -i ${musicPath} -shortest -map 0:v -map 1:a -c:v copy -c:a aac ${outputPath}`;

  exec(command, (err) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Erreur FFmpeg");
    }

    res.sendFile(path.resolve(outputPath), () => {
      fs.unlinkSync(videoPath);
      fs.unlinkSync(musicPath);
      fs.unlinkSync(outputPath);
    });
  });
});

app.listen(3000, () => console.log("Serveur FFmpeg OK"));