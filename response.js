"use strict";

const ok  = (res, data, msg = "Success", code = 200) =>
  res.status(code).json({ success: true,  message: msg, data });

const err = (res, msg = "Error", code = 400, details = null) =>
  res.status(code).json({ success: false, message: msg, ...(details && { details }) });

module.exports = { ok, err };
