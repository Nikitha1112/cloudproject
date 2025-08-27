import express from "express";
import multer from "multer";
import fs from "fs";
import fetch from "node-fetch";
import cors from "cors";

const app = express();
const upload = multer({ dest: "uploads/" });

app.use(cors());
app.use(express.json());

// Your Dropbox generated access token
const DROPBOX_ACCESS_TOKEN ="sl.u.AF8LNQtxWbtwmJIzpqGTt8nM4GSAWFK8PFqckt3OnL_h2giUoaI-jajNYXjxB_OGHeRneRinjbVPmK8zKyUtZvHGUyfQUONdhKHiBFnu7iaSCrbtrrUkxj4wlpwUpD6LtBXuzyeISOFHo7BtvPGmrDIGnKsC2P351uZDXafoX6E2sXfnXBRU9qYarQ8WGi7ehs5iJK2frAZWmZ8IYXFP0N7G7PxPAijKz-h_lLwMOCrQMjFWF6If2FagmD-FfP81Mm83me2AG_gkqjeOPNy1M12gcNiK1Hepf1lwpvtMppqJic3pp1O0kM-dnMg6sL3zBKle6oL7IHq7L8NJdCBLL-vVgO55v7p8RSdDhKjpYoX8KbuUA-Qgz9s6Y7FeWhMPPh9axFNgv9P_4IefJ5BJ5nVQt8BVPNBDJz-rL2Ul3orSyj9UKqoRXlDAmdT4RFEQ7IBXqIcyUnhivldnp6Y_Jmy2xSRmDBmxSohSOwmoI3vqhK-0Xs7rqoGttj3zUE0mJ3L3DJRcsG0lfEMSpeMvxJ9oWQljhT6sha7_a-k9jJWps-ztJwRZSTVVOINCqkyaUmihMaEbTh0sBpJkOzsmwDC0f-TnZji3pgnO2BMv323hkEq95D9YClKU-6W2i4DLM9ecaYPrYinN5IkkzR3bboY6a7_A0oNFShO-OvRVFvLm12zNK6Ddi-sAZ6SikYLrKrNjqWVW0erCjfPkiGMkukVyiMMW2LVTTA9ynWPPpyPrzAE2PwJ0HUvxYLwc89OSz5wPiRGxhCvdtOpcxk9dG0aFWpqEbVy6lCgWZCQ5aWeob9H0CoUhsLobqK7ZWx1XqOrNgZgKFwKWRkiJahfg8jBJ9CA9XeS5H1TvBP09ws9pB-2qoA70BaVwy5Cr10P0jFc0Jlyp6EJEo_S6vZaLmAz58TjpL6y38n8oy4aAyi36C1d2wN_-03_JNMns0eacPi78-iHYHGvgw7BlEbYlIYyTzdd8Zfhu0XTAZ5Ar1FnwJdnWQjHtQtedFoIDEBBIv8avc8wNnUV8S-mRwHYuouROzx_tt4BJXdbBK5BpkBBImWlCS5xiEOkut59hgzKX8KOU35w4gzggY2zmP5vd_zMwy8L8euOkHmTwub3yUOzfN3xJvofNV7Q6QZGFNnXqFlkMiPYynovXJ5Vjas7-5pWm1f6X-OnYBNvMeRrQSZ9opgIYrH28PxZQwmBPTOT0sJloU8Ssz4xv1SGl2V7DpPcGbIQD9xasSn7UBgeVZgSUi3zWYksZxkawADC7XN0fV34nXKg6IkTIcJdSuIGqiweik92HSdy1YJdy19emQMiHBEK4VI57ECaRDcmfz9GsueV8hYVpxq-SZMKa-_H1mWs_VubOhGV-4X8bzs_fkYrfogMqg7pP0ZGu6-7VEUNIgFT13zF4OwlGONh_u33rgcBa";
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      console.error("No file uploaded. req.file is undefined");
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    console.log("Uploading file:", fileName, "from path:", filePath);

    const fileContent = fs.readFileSync(filePath);

    const response = await fetch("https://content.dropboxapi.com/2/files/upload", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${DROPBOX_ACCESS_TOKEN}`,
        "Dropbox-API-Arg": JSON.stringify({
          path: `/${fileName}`,
          mode: "overwrite",
        }),
        "Content-Type": "application/octet-stream",
      },
      body: fileContent,
    });

    const text = await response.text(); // read body only once
    if (!response.ok) {
      console.error("Dropbox upload failed:", text);
      return res.status(500).json({ error: "Dropbox upload failed", details: text });
    }

    const data = JSON.parse(text); // now parse safely
    fs.unlinkSync(filePath); // delete temp file

    res.json({ name: data.name, path: data.path_lower });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Internal Server Error", details: err.message });
  }
});



app.listen(5000, () => console.log("✅ Backend running at http://localhost:5000"));
