const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');  

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Database connection
const connection = mysql.createConnection({
  host: '202.144.155.22', //'172.21.22.9'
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
  
    const query = 'SELECT * FROM masterthrams WHERE owner_cid = ?';
  
    connection.query(query, [cid], (err, result) => {
      if (err) {
        console.error('Error fetching data from MasterThrams:', err.stack);
        return res.status(500).json({ status: 'error', message: 'Error fetching data from MasterThrams' });
      }
  
      if (result.length === 0) {
        return res.status(404).json({ status: 'error', message: 'CID not found in MasterThrams' });
      }
  
      console.log('Fetched Data:', JSON.stringify(result, null, 2)); // <-- Debug output
  
      const userInfo = {
        cid: result[0].owner_cid,
        name: result[0].owner_name,
        plots: result.map(row => {
          console.log('Row:', row); // <-- Log each row
          return {
            plotID: row.plotID || row.plot_id || row.PLOT_ID // Adjust column name here
          };
        })
      };
  
    // Extract first row's data safely
    const data = result[0];

    return res.status(200).json({
      status: 'success',
      data: {
        cid: data.owner_cid,
        name: data.ownerName,
        plotID: data.PlotID,
        contact: data.contact,
        awareOfGMC: data.awareOfGMC,
        awareOfRe: data.awareOfRe,
        altpl: data.altpl,
        rssamepl: data.rssamepl,
        rentsup: data.rentsup,
        transsup: data.transsup,
        HHM: data.HHM,
        domi: data.domi,
        ndomi: data.ndomi,
        disability: data.disability,
        sdis: data.sdis,
        reliact: data.reliact,
        studentaff: data.studentaff,
        wetdry: data.wetdry,
        conzone: data.conzone,
        team: data.team,
      }
    });
  });
});

// **API to insert data into generalhouseholdinfo**
app.post('/submit-data', (req, res) => {
  const { cid, name, plotID, contact, awareOfGMC, awareOfRe, altpl, rssamepl, rentsup, transsup, 
    HHM, domi, ndomi, disability, sdis, reliact, studentaff, wetdry, conzone, team } = req.body;

  if (!cid || !name || !plotID || !contact || !awareOfGMC || !awareOfRe || !altpl || !rssamepl || !rentsup || !transsup
    || !HHM || !domi || !ndomi || !disability || !sdis || !reliact || !studentaff || !wetdry || !conzone || !team) {
    return res.status(400).json({ status: 'error', message: 'All fields are required' });
  }

  const query = `INSERT INTO generalhouseholdinfo 
    (cid, name, plotID, contact, awaregmc, awarerelocation, alternativeplace, 
    acceptsamenesettle, rentalincomesuport, transportationasit, 
    householdsizecnsusrecord, domicile, nonedomicile, disability, specifydisable, 
    religiousactivity, studentsaffected, landawarewetdryland, constructionzone, surveyteam) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  connection.query(query, [cid, name, plotID, contact, awareOfGMC, awareOfRe, altpl, rssamepl, rentsup, transsup, 
    HHM, domi, ndomi, disability, sdis, reliact, studentaff, wetdry, conzone, team], (err, result) => {
    if (err) {
      console.error('Error inserting data:', err.stack);
      return res.status(500).json({ status: 'error', message: 'Error inserting data into generalhouseholdinfo' });
    }

    return res.status(200).json({ status: 'success', message: 'Data successfully Inserted' });
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server running at https://d990-2405-d000-b109-4b3f-313b-1fb3-33fb-f949.ngrok-free.app:${port}`);
});
