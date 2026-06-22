const express = require('express');
const router = express.Router();
const { getTrades, addTrade, importTrades, updateTrade, deleteTrade, resetAccount, bulkDeleteTrades } = require('../controllers/tradeController');
const { protect } = require('../middleware/authMiddleware');
const { checkTradeLimit } = require('../middleware/checkPlanLimits');

router.use(protect);

router.get('/', getTrades);
router.post('/', checkTradeLimit, addTrade);
router.post('/bulk', protect, importTrades);
router.delete('/bulk', bulkDeleteTrades);
router.put('/:id', updateTrade);
router.delete('/reset', resetAccount);
router.delete('/:id', deleteTrade);

module.exports = router;
