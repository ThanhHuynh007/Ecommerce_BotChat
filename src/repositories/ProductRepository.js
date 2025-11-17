const Product = require('../models/ProductModel');

const findByName = (name) => Product.findOne({ name });

const create = (payload) => Product.create(payload);

const findById = (id) => Product.findById(id);

const updateById = (id, data) => Product.findByIdAndUpdate(id, data, { new: true });

const deleteById = (id) => Product.findByIdAndDelete(id);

const deleteManyByIds = (ids) => Product.deleteMany({ _id: ids });

const count = (filter) => Product.countDocuments(filter);

const findWithOptions = (filter, { limit, skip, sort }) => {
  const query = Product.find(filter);
  if (typeof limit === 'number' && limit > 0) {
    query.limit(limit);
  }
  if (typeof skip === 'number' && skip > 0) {
    query.skip(skip);
  }
  if (sort && Object.keys(sort).length) {
    query.sort(sort);
  }
  return query.exec();
};

module.exports = {
  findByName,
  create,
  findById,
  updateById,
  deleteById,
  deleteManyByIds,
  count,
  findWithOptions,
};
