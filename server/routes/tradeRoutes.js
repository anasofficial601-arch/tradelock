const express = require('express');
const router = express.Router();
const { getTrades, addTrade, addTradesBulk, updateTrade, deleteTrade, resetAccount } = require('../controllers/tradeController');
const { protect } = require('../middleware/authMiddleware');
const { checkTradeLimit } = require('../middleware/checkPlanLimits');

router.use(protect);

router.get('/', getTrades);
router.post('/', checkTradeLimit, addTrade);
router.post('/bulk', checkTradeLimit, addTradesBulk);
router.put('/:id', updateTrade);
router.delete('/reset', resetAccount);
router.delete('/:id', deleteTrade);

module.exports = router;
