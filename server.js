const express = require('express');
const multer = require('multer');
const textToSpeech = require('@google-cloud/text-to-speech');
const fs = require('fs');
const path = require('path');
const util = require('util');
const pdfParse = require('pdf-parse');

const app = express();
const upload = multer({ dest: 'uploads/' });

// Creates a client
const client = new textToSpeech.TextToSpeechClient({
    keyFilename: 'adminRoleKey.json', // Ensure this path is correct
});

// Serve static files from the root directory
app.use(express.static(__dirname));

// Route to serve the index.html file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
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

        // Write the binary audio content to a local file
        const writeFile = util.promisify(fs.writeFile);
        const outputFilePath = path.join(__dirname, 'audio', 'output.mp3');
        await writeFile(outputFilePath, response.audioContent, 'binary');

        // Send the audio file as a response
        res.sendFile(outputFilePath);
    } catch (error) {
        console.error('Error converting PDF to audio:', error);
        res.status(500).send('Conversion failed.');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
