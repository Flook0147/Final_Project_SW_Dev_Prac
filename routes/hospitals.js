const express = require('express');
const {getHospitals,getHospital,CreateHospital,UpdateHospital,DeleteHospital} = require('../controllers/hospitals');
const router = express.Router();

const appointmentRouter = require('./appointments');

const {protect, authorize} = require('../middleware/auth');

router.use('/:hospitalId/appointments', appointmentRouter);

router.route('/').get(getHospitals).post(protect,authorize('admin'),CreateHospital);
router.route('/:id').get(getHospital).put(protect,authorize('admin'),UpdateHospital).delete(protect,authorize('admin'),DeleteHospital);

module.exports = router;