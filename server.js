const express = require('express');
const multer = require('multer');
const textToSpeech = require('@google-cloud/text-to-speech');
const fs = require('fs');
const path = require('path');
const util = require('util');
const pdfParse = require('pdf-parse');

const app = express();
const upload = multer({ dest: 'uploads/' });


const client = new textToSpeech.TextToSpeechClient({
    keyFilename: 'adminRoleKey.json', 
});

// Serve static files from the 'public' directory

app.use(express.static(path.join(__dirname, 'public'))); 

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html')); 
});


app.post('/convert', upload.single('file'), async (req, res) => {
    const filePath = path.join(__dirname, req.file.path);

    try {
        // Read the PDF file and extract text
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);
        const text = pdfData.text;

        // Construct the request
        const request = {
            input: { text: text },
            voice: { languageCode: 'en-US', ssmlGender: 'NEUTRAL' },
            audioConfig: { audioEncoding: 'MP3' },
        };

        // Performs the text-to-speech request
        const [response] = await client.synthesizeSpeech(request);

        // Instead of writing to a file and then sending, send the audio content directly
        res.set('Content-Type', 'audio/mpeg'); // Set the correct content type
        res.send(response.audioContent); // Send the binary audio content directly

    } catch (error) {
        console.error('Error converting PDF to audio:', error);
        // Send a more specific error message back to the client
        res.status(500).send('Failed to convert PDF to audio. Please try again.');
    } finally {
        // Clean up the uploaded file
        fs.unlink(filePath, (err) => {
            if (err) console.error('Error deleting uploaded file:', err);
        });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});