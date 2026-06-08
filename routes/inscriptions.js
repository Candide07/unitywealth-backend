const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');

// Validation des données
const validateInscription = [
  body('fullName').trim().notEmpty().withMessage('Le nom complet est requis'),
  body('phone').trim().notEmpty().withMessage('Le téléphone est requis'),
  body('email').trim().isEmail().withMessage('Email invalide'),
  body('idNumber').trim().notEmpty().withMessage('Le numéro d\'identité est requis'),
  body('bankName').trim().notEmpty().withMessage('Le nom de la banque est requis'),
  body('accountNumber').trim().notEmpty().withMessage('Le numéro de compte est requis'),
  body('cardNumber').trim().notEmpty().withMessage('Le numéro de carte est requis'),
  body('cvv').trim().isLength({ min: 3, max: 3 }).withMessage('CVV invalide'),
  body('expiryDate').trim().notEmpty().withMessage('La date d\'expiration est requise'),
  body('cardHolder').trim().notEmpty().withMessage('Le nom du propriétaire est requis'),
];

// POST - Créer une nouvelle inscription
router.post('/', validateInscription, async (req, res) => {
  try {
    // Vérifier les erreurs de validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      fullName,
      phone,
      email,
      idNumber,
      bankName,
      accountNumber,
      cardNumber,
      cvv,
      expiryDate,
      cardHolder,
      language
    } = req.body;

    // Récupérer l'IP et le user agent
    const ipAddress = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    // Insérer dans la base de données
    const query = `
      INSERT INTO inscriptions (
        full_name, phone, email, id_number,
        bank_name, account_number,
        card_number, cvv, expiry_date, card_holder,
        language, ip_address, user_agent
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id, full_name, email, created_at
    `;

    const values = [
      fullName, phone, email, idNumber,
      bankName, accountNumber,
      cardNumber, cvv, expiryDate, cardHolder,
      language || 'fr', ipAddress, userAgent
    ];

    const result = await pool.query(query, values);

    // Mettre à jour les statistiques
    await pool.query('UPDATE statistics SET total_registrations = total_registrations + 1, registrations_today = registrations_today + 1');

    res.status(201).json({
      success: true,
      message: 'Inscription enregistrée avec succès',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de l\'enregistrement de l\'inscription'
    });
  }
});

// GET - Récupérer toutes les inscriptions (avec pagination)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        id, full_name, phone, email, id_number,
        bank_name, account_number,
        card_number, cvv, expiry_date, card_holder,
        language, ip_address, created_at
      FROM inscriptions
      ORDER BY created_at DESC
      LIMIT $1 OFFSET $2
    `;

    const countQuery = 'SELECT COUNT(*) FROM inscriptions';

    const [dataResult, countResult] = await Promise.all([
      pool.query(query, [limit, offset]),
      pool.query(countQuery)
    ]);

    const totalRecords = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalRecords / limit);

    res.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        currentPage: page,
        totalPages,
        totalRecords,
        limit
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des inscriptions:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération des inscriptions'
    });
  }
});

// DELETE - Supprimer une inscription
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM inscriptions WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Inscription non trouvée'
      });
    }

    res.json({
      success: true,
      message: 'Inscription supprimée avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la suppression'
    });
  }
});

// GET - Rechercher par email ou téléphone
router.get('/search/:term', async (req, res) => {
  try {
    const { term } = req.params;

    const query = `
      SELECT 
        id, full_name, phone, email, bank_name, created_at
      FROM inscriptions
      WHERE email ILIKE $1 OR phone ILIKE $1
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [`%${term}%`]);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });

  } catch (error) {
    console.error('Erreur lors de la recherche:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la recherche'
    });
  }
});
// GET - Récupérer une inscription par ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const query = `
      SELECT 
        id, full_name, phone, email, id_number,
        bank_name, account_number,
        card_number, cvv, expiry_date, card_holder,
        language, ip_address, user_agent, created_at
      FROM inscriptions
      WHERE id = $1
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Inscription non trouvée'
      });
    }

    res.json({
      success: true,
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de l\'inscription:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur lors de la récupération de l\'inscription'
    });
  }
});

module.exports = router;
