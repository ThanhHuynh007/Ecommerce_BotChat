const success = (res, message = 'SUCCESS', data = null, status = 200) =>
  res.status(status).json({ status: 'OK', message, data });

const error = (res, message = 'ERROR', status = 400, data = null) =>
  res.status(status).json({ status: 'ERR', message, data });

module.exports = { success, error };
