const express = require('express');
const router = express.Router();
const {
    getCompanies,
    getCompanyById,
    createCompany,
    updateCompany,
    deleteCompanies,
    searchCompanies,
} = require('../controllers/company.controller');

router.get('/search', searchCompanies);

router.route('/').get(getCompanies).post(createCompany).delete(deleteCompanies);

router
    .route('/:id')
    .get(getCompanyById)
    .put(updateCompany);

module.exports = router;
