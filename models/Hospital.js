const mongoose = require('mongoose');
const { post } = require('../routes/hospitals');
const hospitalSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true, 'Please add a name'],
        uinque : true,
        trim : true,
        maxlength : [50, 'Name can not be more than 50 characters']
    },
    address : {
        type : String,
        required : [true, 'Please add an address'],
    },
    distinct : {
        type : String,
        required : [true, 'Please add a distinct'],
    },
    province : {
        type : String,
        required : [true, 'Please add a province'],
    },
    postalcode : {
        type : String,
        required : [true, 'Please add a postal code'],
        maxlength : [5, 'Postal code can not be more than 5 characters']
    },
    tel : {
        type : String,
    },
    region : {
        type : String,
        required : [true, 'Please add a region'],
    }  
},{
    toJSON : {virtuals : true},
    toObject : {virtuals : true}
});

hospitalSchema.virtual('appointments', {
    ref : 'Appointment',
    localField : '_id',
    foreignField : 'hospital',
    justOne : false
});

module.exports = mongoose.model('Hospital', hospitalSchema);