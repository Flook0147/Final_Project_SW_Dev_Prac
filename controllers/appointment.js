const Appointment = require('../models/Appointment');
const Hospital = require('../models/Hospital');

//@desc Get all appointments
//@route GET /api/v1/appointments
//@access Private
exports.getAppointments = async (req, res, next) => {
    let query;

    if (req.user.role !== 'admin') {
        query = Appointment.find({ user: req.user.id });
    }
    else {
        query = Appointment.find();
    }

    try {
        query = await query;

        res.status(200).json({ 
            success: true, 
            count: query.length, 
            data: query 
        });
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({ 
            success: false ,
            message : "Cannot find appointments"
        });
    }
}

exports.getAppointment = async (req, res, next) => {
    try{
        const appointment = await Appointment.findById(req.params.id).populate({
            path : 'hospital',
            select : 'name description tel'
        });
        if (!appointment){
            return res.status(404).json({
                success : false,
                message : `No appointment with the id of ${req.params.id}`
            });
        }

        res.status(200).json({ 
            success: true, 
            data: appointment 
        });
    }catch(err){
        console.log(err);
        return res.status(500).json({ 
            success: false ,
            message : "Cannot find appointment"
        });
    }
}

exports.addAppointment = async (req, res, next) => {
    try {
        req.body.hospital = req.params.hospitalId;

        const hospital = await Hospital.findById(req.params.hospitalId);

        if (!hospital) {
            return res.status(404).json({
                success: false,
                message: `No hospital with the id of ${req.params.hospitalId}`
            });
        }

        req.body.user = req.user.id;

        const existAppointment = await Appointment.find({user:req.user.id});

        if (existAppointment.length >= 3 && req.user.role !== 'admin') {
            return res.status(400).json({
                success: false,
                message: `The user with ID ${req.user.id} has already made 3 appointments`
            });
        }

        const appointment = await Appointment.create(req.body);

        res.status(200).json({
            success: true,
            data: appointment
        });
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Cannot create appointment"
        });
    }
}

exports.updateAppointment = async (req, res, next) => {
    try {
        let appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: `No appointment with the id of ${req.params.id}`
            });
        }

        if (appointment.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: `User ${req.user.id} is not authorized to update this appointment`
            });
        }

        appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: appointment
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Cannot update appointment"
        });
    }
}

exports.DeleteAppointment = async (req, res, next) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: `No appointment with the id of ${req.params.id}`
            });
        }

        if (appointment.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: `User ${req.user.id} is not authorized to update this appointment`
            });
        }

        await appointment.deleteOne({_id: req.params.id});

        res.status(200).json({
            success: true,
            data: {}
        });
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({
            success: false,
            message: "Cannot delete appointment"
        });
    }
}