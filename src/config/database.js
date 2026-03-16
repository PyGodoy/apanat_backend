const express = require ('express');
const {Pool} = require('pg');

const pool = new Pool ({
    connectionString : process.env.DATABASE_URL,
    ssl : {rejectionunauthorized: false}
});

module.exports = pool;