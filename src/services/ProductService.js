const ProductRepository = require('../repositories/ProductRepository');
const logger = require('../utils/logger');

const createProduct = (newProduct) => {
  return new Promise(async (resolve, reject) => {
    const { name, image, type, price, countInStock, rating, description, discount } = newProduct;
    try {
      const checkProduct = await ProductRepository.findByName(name);
      if (checkProduct) {
        return resolve({
          status: 'ERR',
          message: 'The name of product is already',
        });
      }

      const createdProduct = await ProductRepository.create({
        name,
        image,
        type,
        price,
        countInStock: Number(countInStock),
        rating,
        description,
        discount: Number(discount),
      });

      return resolve({
        status: 'OK',
        message: 'SUCCESS',
        data: createdProduct,
      });
    } catch (e) {
      logger.error('Error in createProduct', e);
      return reject(e);
    }
  });
};

const updateProduct = (id, data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const checkProduct = await ProductRepository.findById(id);
      if (!checkProduct) {
        return resolve({
          status: 'OK',
          message: 'The product is not defined',
        });
      }
      const updatedProduct = await ProductRepository.updateById(id, data);
      return resolve({
        status: 'OK',
        message: 'SUCCESS',
        data: updatedProduct,
      });
    } catch (e) {
      return reject(e);
    }
  });
};

const deleteProduct = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const checkProduct = await ProductRepository.findById(id);
      if (!checkProduct) {
        return resolve({
          status: 'OK',
          message: 'The product is not defined',
        });
      }
      await ProductRepository.deleteById(id);
      return resolve({
        status: 'OK',
        message: 'Delete success',
      });
    } catch (e) {
      return reject(e);
    }
  });
};

const deleteManyProduct = (ids) => {
  return new Promise(async (resolve, reject) => {
    try {
      await ProductRepository.deleteManyByIds(ids);
      resolve({
        status: 'OK',
        message: 'Delete success',
      });
    } catch (e) {
      reject(e);
    }
  });
};

const getAllProduct = (limit, page, sort, filter) => {
  return new Promise(async (resolve, reject) => {
    try {
      const safeLimit = Number(limit);
      const safePage = Number(page);

      let sortOption = {};
      if (sort) {
        const [field, order] = sort.split(':');
        if (field && ['name', 'price', 'rating'].includes(field) && ['asc', 'desc'].includes(order)) {
          sortOption[field] = order === 'asc' ? 1 : -1;
        } else {
          return resolve({
            status: 'ERR',
            message: 'Tham số sort không hợp lệ. Sử dụng định dạng: field:order (ví dụ: price:asc, name:desc)',
          });
        }
      }

      let filterOption = {};
      if (Array.isArray(filter)) {
        const filterType = filter[0];
        const filterValue = filter[1];
        if (filterType === 'name' && filterValue) {
          filterOption.name = { $regex: filterValue, $options: 'i' };
        }
      } else if (typeof filter === 'string') {
        filterOption.name = { $regex: filter, $options: 'i' };
      } else if (filter && typeof filter === 'object') {
        if (filter.type) {
          filterOption.type = filter.type;
        }
        if (filter.name) {
          filterOption.name = { $regex: filter.name, $options: 'i' };
        }
        if (filter.minPrice || filter.maxPrice) {
          filterOption.price = {};
          if (filter.minPrice && !isNaN(Number(filter.minPrice))) {
            filterOption.price.$gte = Number(filter.minPrice);
          }
          if (filter.maxPrice && !isNaN(Number(filter.maxPrice))) {
            filterOption.price.$lte = Number(filter.maxPrice);
          }
        }
      }

      const totalProduct = await ProductRepository.count(filterOption);
      const allProduct = await ProductRepository.findWithOptions(filterOption, {
        limit: safeLimit,
        skip: safePage * safeLimit,
        sort: sortOption,
      });

      resolve({
        status: 'OK',
        message: 'SUCCESS',
        data: {
          items: allProduct,
          total: totalProduct,
          pageCurrent: safePage + 1,
          limit: safeLimit,
        },
      });
    } catch (e) {
      logger.error('Lỗi trong getAllProduct service', e);
      reject(new Error(`Không thể lấy sản phẩm: ${e.message}`));
    }
  });
};

const getDetailsProduct = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      const product = await ProductRepository.findById(id);
      if (!product) {
        return resolve({
          status: 'OK',
          message: 'The product is not defined',
        });
      }
      resolve({
        status: 'OK',
        message: 'SUCCESS',
        data: product,
      });
    } catch (e) {
      reject(e);
    }
  });
};

const getAllType = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const types = await ProductRepository.findWithOptions({}, { limit: 0, skip: 0, sort: {} });
      const uniqueTypes = [...new Set(types.map((item) => item.type))];
      resolve({
        status: 'OK',
        message: 'SUCCESS',
        data: uniqueTypes,
      });
    } catch (e) {
      reject(e);
    }
  });
};

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  deleteManyProduct,
  getAllProduct,
  getDetailsProduct,
  getAllType,
};
