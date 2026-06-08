const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET - Statistiques globales
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        COUNT(*) as total_inscriptions,
        COUNT(CASE WHEN DATE(created_at) = CURRENT_DATE THEN 1 END) as today_inscriptions,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as week_inscriptions,
        COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as month_inscriptions,
        COUNT(DISTINCT bank_name) as unique_banks
      FROM inscriptions
    `;

    const result = await pool.query(query);

    res.json({
      success: true,
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des stats:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des statistiques'
    });
  }
});

// GET - Statistiques par banque
router.get('/banks', async (req, res) => {
  try {
    const query = `
      SELECT 
        bank_name,
        COUNT(*) as count,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM inscriptions), 2) as percentage
      FROM inscriptions
      GROUP BY bank_name
      ORDER BY count DESC
    `;

    const result = await pool.query(query);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des stats banques:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des statistiques bancaires'
    });
  }
});

// GET - Inscriptions par jour (derniers 30 jours)
router.get('/timeline', async (req, res) => {
  try {
    const query = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM inscriptions
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `;

    const result = await pool.query(query);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de la timeline:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération de la timeline'
    });
  }
});

// GET - Statistiques par langue
router.get('/languages', async (req, res) => {
  try {
    const query = `
      SELECT 
        language,
        COUNT(*) as count,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM inscriptions), 2) as percentage
      FROM inscriptions
      GROUP BY language
      ORDER BY count DESC
    `;

    const result = await pool.query(query);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des stats langues:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des statistiques linguistiques'
    });
  }
});

module.exports = router;
