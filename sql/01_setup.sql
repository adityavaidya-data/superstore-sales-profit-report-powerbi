-- Superstore analysis: setup
-- Aditya Vaidya
-- MySQL 8, import the orders sheet first as table orders_raw

USE superstore;

-- two lines are in the sheet twice, keep one of each
CREATE OR REPLACE VIEW v_lines AS
SELECT DISTINCT
    order_id,
    order_date,
    segment,
    country,
    city,
    state,
    region,
    category,
    sub_category,
    product_id,
    product_name,
    quantity,
    discount,
    sales,
    profit,
    discount > 0.20 AS is_big_discount,
    profit < 0 AS is_loss
FROM orders_raw;
