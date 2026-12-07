require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
const PRIVATE_APP_ACCESS = process.env.HUBSPOT_ACCESS_TOKEN;
const CUSTOM_OBJECT_TYPE = process.env.CUSTOM_OBJECT_TYPE || '2-74137876';
const PORT = process.env.PORT || 3000;

const hubspotHeaders = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json',
};

// ROUTE 1: Homepage - Fetch and display Bonsai Specimens records
app.get('/', async (req, res) => {
    const url = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}?properties=name,species,origin_notes`;
    try {
        const resp = await axios.get(url, { headers: hubspotHeaders });
        const data = resp.data.results || [];
        res.render('homepage', {
            title: 'Bonsai Specimens | HubSpot APIs',
            data,
        });
    } catch (error) {
        console.error(error.response?.data || error);
        res.status(500).send('Failed to fetch Bonsai Specimens from HubSpot.');
    }
});

// ROUTE 2: Render form to create a new Bonsai Specimen record
app.get('/update-cobj', (req, res) => {
    res.render('updates', {
        title: 'Update Custom Object Form | Integrating With HubSpot I Practicum',
    });
});

// ROUTE 3: Handle form submission and create a new Bonsai Specimen record
app.post('/update-cobj', async (req, res) => {
    const url = `https://api.hubapi.com/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`;
    const newRecord = {
        properties: {
            name: req.body.name,
            species: req.body.species,
            origin_notes: req.body.origin_notes,
        },
    };

    try {
        await axios.post(url, newRecord, { headers: hubspotHeaders });
        res.redirect('/');
    } catch (error) {
        console.error(error.response?.data || error);
        res.status(500).send('Failed to create Bonsai Specimen in HubSpot.');
    }
});

// * Localhost
app.listen(PORT, () => console.log(`Listening on http://localhost:${PORT}`));