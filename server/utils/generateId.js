const Counter = require('../models/Counter');

const generatePatientId = async () => {
    try {
        // Find and increment the counter atomically
        const counter = await Counter.findByIdAndUpdate(
            'patientId',
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );

        // Format as 4-digit number with leading zeros
        const sequentialNumber = String(counter.seq).padStart(4, '0');

        return `OPID-${sequentialNumber}`;
    } catch (error) {
        console.error('Error generating patient ID:', error);
        throw error;
    }
};

const generateDoctorId = async () => {
    try {
        // Find and increment the counter atomically
        const counter = await Counter.findByIdAndUpdate(
            'doctorId',
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );

        // Format as 4-digit number with leading zeros
        const sequentialNumber = String(counter.seq).padStart(4, '0');

        return `DOC-${sequentialNumber}`;
    } catch (error) {
        console.error('Error generating doctor ID:', error);
        throw error;
    }
};

const generateVisitId = () => {
    const timestamp = Date.now();
    const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');

    return `VISIT-${timestamp}-${random}`;
};

const generateReportId = () => {
    const timestamp = Date.now();
    const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');

    return `REPORT-${timestamp}-${random}`;
};

const generateQueryId = () => {
    const timestamp = Date.now();
    const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');

    return `QUERY-${timestamp}-${random}`;
};

module.exports = {
    generatePatientId,
    generateDoctorId,
    generateVisitId,
    generateReportId,
    generateQueryId
};
