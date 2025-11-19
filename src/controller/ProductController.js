const ProductService = require("../services/ProductService");
const { success, error } = require("../utils/response");

const createProduct = async (req, res) => {
  try {
    const { name, image, type, price, countInStock, rating, description, discount } =
      req.body;
    if (!name || !image || !type || !price || !countInStock || !rating || !discount) {
      return error(res, "The input is required");
    }
    const response = await ProductService.createProduct(req.body);
    return success(res, response.message, response.data);
  } catch (e) {
    return error(res, e.message || e, 500);
  }
};

const updateProduct = async (req, res) => {
    try {
        const productId = req.params.id
        const data = req.body
        if(!productId) {
            return error(res, 'The productId is required')
        }
        const response = await ProductService.updateProduct(productId, data)
        return success(res, response.message, response.data)
    } catch(e) {
        return error(res, e.message || e, 500)
    }
}

const getDetailsProduct = async (req, res) => {
    try {
        const productId = req.params.id
        const token = req.headers
        if(!productId) {
            return error(res, 'The productId is required')
        }
        const response = await ProductService.getDetailsProduct(productId)
        return success(res, response.message, response.data)
    } catch(e) {
        return error(res, e.message || e, 500)
    }
}

const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id
        if(!productId) {
            return error(res, 'The productId is required')
        }
        const response = await ProductService.deleteProduct(productId)
        return success(res, response.message, response.data)
    } catch(e) {
        return error(res, e.message || e, 500)
    }
}

const deleteMany = async (req, res) => {
    try {
        const ids = req.body.ids
        if(!ids) {
            return error(res, 'The ids is required')
        }
        const response = await ProductService.deleteManyProduct(ids)
        return success(res, response.message, response.data)
    } catch(e) {
        return error(res, e.message || e, 500)
    }
}

const getAllProduct = async (req, res) => {
    try {
        const { limit = 8, page = 0, sort, filter } = req.query; // Default values
        const response = await ProductService.getAllProduct(Number(limit), Number(page), sort, filter);
        return success(res, response.message, response.data);
    } catch (e) {
        return error(res, e.message || 'Internal server error', 500);
    }
};

const getAllType = async (req, res) => {
    try {
        const response = await ProductService.getAllType();
        return success(res, response.message, response.data);
    } catch (e) {
        return error(res, e.message || 'Internal server error', 500);
    }
};

const createProductType = async (req, res) => {
    try {
        const response = await ProductService.createProductType(req.body);
        if (response.status !== 'OK') {
            return error(res, response.message || 'Unable to create type');
        }
        return success(res, response.message, response.data);
    } catch (e) {
        return error(res, e.message || 'Internal server error', 500);
    }
};

module.exports = {
  createProduct,
  updateProduct,
  getDetailsProduct,
  deleteProduct,
  deleteMany,
  getAllProduct,
  getAllType,
  createProductType
};
