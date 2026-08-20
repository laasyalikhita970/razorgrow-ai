const express = require('express');
const router = express.Router();
const agentController = require('../controllers/agentController');

router.post('/chat', agentController.processChat);
router.get('/products', agentController.getProducts);
router.get('/logs', agentController.getLogs);

module.exports = router;
