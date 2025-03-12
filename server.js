//Final
const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// Database connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'ysam',
  password: '1510',
  database: 'GMCIAS'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to the database:', err.stack);
    return;
  }
  console.log('Connected to the MariaDB database.');
});

// **API to fetch data from MasterThrams based on CID**
app.post('/fetch-data', (req, res) => {
  const { cid } = req.body;

  if (!cid) {
    return res.status(400).json({ status: 'error', message: 'CID is required' });
  }

  const query = 'SELECT owner_cid, ownerName, PlotID FROM MasterThrams WHERE owner_cid = ?';

  connection.query(query, [cid], (err, result) => {
    if (err) {
      console.error('Error fetching data from MasterThrams:', err.stack);
      return res.status(500).json({ status: 'error', message: 'Error fetching data from MasterThrams' });
    }

    if (result.length === 0) {
      return res.status(404).json({ status: 'error', message: 'CID not found in MasterThrams' });
    }

    const { owner_cid, ownerName, PlotID, contact, awareOfGMC, awareOfRe, altpl, rssamepl, rentsup, transsup, 
        HHM, domi, ndomi, disability, sdis,reliact, studentaff, wetdry, conzone,team } = result[0];

    res.status(200).json({
      status: 'success',
      data: {
        cid: owner_cid,
        name: ownerName,
        plotID: PlotID,
        contact: contact,
        awareOfGMC: awareOfGMC,
        awareOfRe: awareOfRe,
        altpl:altpl,
       // dzongkhagPreference:dzongkhagPreference,
        rssamepl:rssamepl,
        rentsup:rentsup,
        transsup:transsup,
        HHM:HHM,
        domi:domi,
        ndomi:ndomi,
        disability:disability,
        sdis:sdis,
        reliact:reliact,
        studentaff:studentaff,
        wetdry:wetdry,
        conzone:conzone,
        team:team

      }
    });
  });
});

// **API to insert data into generalhouseholdinfo**
app.post('/submit-data', (req, res) => {
  const { cid, name, plotID, contact, awareOfGMC, awareOfRe, altpl, rssamepl, rentsup, transsup, 
    HHM, domi, ndomi, disability, sdis, reliact, studentaff, wetdry, conzone, team} = req.body;

  if (!cid || !name || !plotID || !contact || !awareOfGMC || !awareOfRe || !altpl || !rssamepl || !rentsup || !transsup
    || !HHM || !domi || !ndomi || !disability  || !sdis || !reliact  || !studentaff || !wetdry || !conzone || !team) {
    return res.status(400).json({ status: 'error', message: 'All fields are required' });
  }

  const query = 'INSERT INTO generalhouseholdinfo (cid, name, plotID, contact, awaregmc, awarerelocation, alternativeplace, acceptsamenesettle, rentalincomesuport, transportationasit, householdsizecnsusrecord, domicile, nonedomicile, disability, specifydisable, religiousactivity, studentsaffected, landawarewetdryland, constructionzone, surveyteam) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

  connection.query(query, [cid, name, plotID, contact, awareOfGMC, awareOfRe, altpl, rssamepl, rentsup, transsup, 
    HHM, domi, ndomi, disability, sdis,reliact, studentaff, wetdry, conzone, team], (err, result) => {
    if (err) {
      console.error('Error inserting data:', err.stack);
      return res.status(500).json({ status: 'error', message: 'Error inserting data into generalhouseholdinfo' });
    }

    res.status(200).json({ status: 'success', message: 'Data successfully Inserted' });
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
