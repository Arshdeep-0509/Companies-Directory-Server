const Company = require('../models/company.model');
const asyncHandler = require('../middleware/async');


// Search companies by name -> GET /api/companies/search
exports.searchCompanies = asyncHandler(async (req, res, next) => {
    const { name } = req.query;

    if (!name) {
        return res.status(400).json({
            success: false,
            error: 'Please provide a name query parameter',
        });
    }

    const companies = await Company.find({
        name: { $regex: name, $options: 'i' },
    }).select('name');

    res.status(200).json({
        success: true,
        count: companies.length,
        data: companies,
    });
});

//  Fetch all companies->  GET /api/companies
exports.getCompanies = asyncHandler(async (req, res, next) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    const { industry, location } = req.query;

    if (industry) {
        if (industry === 'Others') {
            const knownIndustries = [
                "Software Development",
                "Transport",
                "Finance",
                "Healthcare",
                "Education",
                "E-commerce",
                "Real Estate",
                "Automotive",
                "Energy",
                "Telecommunications",
                "Media",
                "Aerospace",
                "Agriculture",
                "Construction",
                "Fashion",
                "Hospitality",
                "Legal",
            ];
            query.industry = { $nin: knownIndustries };
        } else {
            query.industry = industry;
        }
    }

    if (location) {
        query.location = { $regex: location, $options: 'i' };
    }

    const total = await Company.countDocuments(query);
    const companies = await Company.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

    res.status(200).json({
        success: true,
        count: companies.length,
        pagination: {
            totalCount: total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            limit,
        },
        data: companies,
    });
});


//  Fetch single company-> GET /api/companies/:id
exports.getCompanyById = asyncHandler(async (req, res, next) => {
    const company = await Company.findById(req.params.id);

    if (!company) {
        return res.status(404).json({
            success: false,
            error: 'Company not found',
        });
    }

    res.status(200).json({
        success: true,
        data: company,
    });
});


// Create new company -> POST /api/companies
exports.createCompany = asyncHandler(async (req, res, next) => {
    const company = await Company.create(req.body);
    res.status(201).json({
        success: true,
        data: company,
    });
});


// Update company -> PUT /api/companies/:id
exports.updateCompany = asyncHandler(async (req, res, next) => {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    });

    if (!company) {
        return res.status(404).json({
            success: false,
            error: 'Company not found',
        });
    }

    res.status(200).json({
        success: true,
        data: company,
    });
});

// Delete companies -> DELETE /api/companies
exports.deleteCompanies = asyncHandler(async (req, res, next) => {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
            success: false,
            error: 'Please provide an array of company IDs in the body',
        });
    }

    const result = await Company.deleteMany({ _id: { $in: ids } });

    res.status(200).json({
        success: true,
        count: result.deletedCount,
        data: {},
    });
});
