-- Superstore analysis
-- Aditya Vaidya
-- run 01_setup.sql before this

USE superstore;


-- 1. overall numbers
SELECT
    COUNT(*) AS order_lines,
    COUNT(DISTINCT order_id) AS orders,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct,
    ROUND(AVG(is_loss) * 100, 1) AS lines_at_a_loss_pct
FROM v_lines;


-- 2. sales and profit by year
SELECT
    YEAR(order_date) AS order_year,
    COUNT(DISTINCT order_id) AS orders,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(SUM(sales) * 100
        / LAG(SUM(sales)) OVER (ORDER BY YEAR(order_date)) - 100, 1) AS sales_growth_pct
FROM v_lines
GROUP BY order_year
ORDER BY order_year;


-- 3. profit by discount level
SELECT
    ROUND(discount * 100, 0) AS discount_pct,
    COUNT(*) AS order_lines,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(AVG(is_loss) * 100, 1) AS lines_at_a_loss_pct
FROM v_lines
GROUP BY discount_pct
ORDER BY discount_pct;


-- 4. up to 20% discount against more than 20%
SELECT
    IF(is_big_discount, 'More than 20%', 'Up to 20%') AS discount_group,
    COUNT(*) AS order_lines,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(AVG(is_loss) * 100, 1) AS lines_at_a_loss_pct
FROM v_lines
GROUP BY is_big_discount
ORDER BY is_big_discount;


-- 5. what if no discount was above 20%
-- low case: the big discount sales do not happen
-- high case: customers still buy at 20% off
SELECT
    ROUND(SUM(profit), 0) AS profit_now,
    ROUND(SUM(IF(is_big_discount, 0, profit)), 0) AS profit_if_sales_are_lost,
    ROUND(SUM(IF(is_big_discount,
        profit + sales * (0.80 / (1 - discount) - 1),
        profit)), 0) AS profit_if_they_still_buy
FROM v_lines;


-- 6. 10 states with the lowest profit
SELECT
    state,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    SUM(is_big_discount) AS big_discount_lines,
    ROUND(AVG(is_big_discount) * 100, 1) AS big_discount_pct
FROM v_lines
GROUP BY state
ORDER BY SUM(profit)
LIMIT 10;


-- 7. 5 states with the highest profit
SELECT
    state,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    SUM(is_big_discount) AS big_discount_lines,
    ROUND(MAX(discount) * 100, 0) AS highest_discount_pct
FROM v_lines
GROUP BY state
ORDER BY SUM(profit) DESC
LIMIT 5;


-- 8. how much of the big discounts the 10 loss states give
WITH loss_states AS (
    SELECT state, SUM(is_big_discount) AS big_lines, SUM(profit) AS profit
    FROM v_lines
    GROUP BY state
    ORDER BY SUM(profit)
    LIMIT 10
)
SELECT
    COUNT(*) AS states,
    ROUND(SUM(profit), 0) AS profit,
    SUM(big_lines) AS big_discount_lines,
    ROUND(SUM(big_lines) * 100
        / (SELECT SUM(is_big_discount) FROM v_lines), 1) AS share_of_all_big_discounts_pct
FROM loss_states;


-- 9. sub-categories, with profit before and after 20% discount
SELECT
    sub_category,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(SUM(IF(is_big_discount, 0, profit)), 0) AS profit_up_to_20,
    ROUND(SUM(IF(is_big_discount, profit, 0)), 0) AS profit_above_20
FROM v_lines
GROUP BY sub_category
ORDER BY SUM(profit);


-- 10. tables by discount level
SELECT
    ROUND(discount * 100, 0) AS discount_pct,
    COUNT(*) AS order_lines,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(AVG(is_loss) * 100, 1) AS lines_at_a_loss_pct
FROM v_lines
WHERE sub_category = 'Tables'
GROUP BY discount_pct
ORDER BY discount_pct;


-- 11. categories
SELECT
    category,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_lines
GROUP BY category
ORDER BY SUM(profit) DESC;


-- 12. regions
SELECT
    region,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(profit), 0) AS profit,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct,
    ROUND(AVG(is_big_discount) * 100, 1) AS big_discount_pct
FROM v_lines
GROUP BY region
ORDER BY SUM(profit) DESC;


-- 13. customer segments
SELECT
    segment,
    COUNT(DISTINCT order_id) AS orders,
    ROUND(SUM(sales), 0) AS sales,
    ROUND(SUM(sales) * 100 / SUM(SUM(sales)) OVER (), 1) AS sales_share_pct,
    ROUND(SUM(profit) * 100 / SUM(sales), 1) AS margin_pct
FROM v_lines
GROUP BY segment
ORDER BY SUM(sales) DESC;


-- 14. 5 products that lost the most
SELECT
    product_name,
    COUNT(*) AS order_lines,
    ROUND(AVG(discount) * 100, 0) AS avg_discount_pct,
    ROUND(SUM(profit), 0) AS profit
FROM v_lines
GROUP BY product_id, product_name
ORDER BY SUM(profit)
LIMIT 5;
