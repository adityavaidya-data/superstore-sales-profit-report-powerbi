# Superstore Sales and Profit Analysis

**Above a 20% discount, 97 of 100 sales lose money.** This project follows 10,192 order lines from 2023 to 2026 to find out why a growing store keeps so little of what it sells, and what would fix it.

### [Interactive story](https://adityavaidya-data.github.io/superstore-sales-profit-report-powerbi/) · [Report (PDF)](report/Superstore_Report.pdf) · [Power BI file](powerbi/Superstore_report.pbix) · [SQL](sql/02_analysis.sql) · [Tableau dashboard](https://github.com/adityavaidya-data/superstore-sales-tableau)

[![10,192 sales on a map, profits rising and losses falling](images/01_map.jpg)](https://adityavaidya-data.github.io/superstore-sales-profit-report-powerbi/)

## What the data says

| Finding | Number |
|---|---|
| Sales, 2023 to 2026 | **$2.33M**, up 58% from 2024 to 2026 |
| Kept as profit | **12.6%**, or $292K |
| Lines sold at a loss, up to 20% off | **6%** |
| Lines sold at a loss, more than 20% off | **97%** |
| Money lost on discounts above 20% | **$136K**, from 14% of the lines |
| Share of those discounts given in ten states | **95%**, and all ten lose money |
| Tables, up to 20% off and above | **+$13K** and **-$31K** |

## What to do first

1. **Set a 20% limit on discounts.** On these orders it would have lifted profit from $292K to between $428K and $512K.
2. **Start in Texas, Ohio, Pennsylvania and Illinois.** They give three in four of the big discounts.
3. **Price tables and machines again.** Without the big discounts, both earn money.

The low number assumes every sale above the limit disappears. The high number assumes customers still buy at 20% off. The real result would be in between, so I would test the limit in one state first.

## The charts

| | |
|---|---|
| ![Sales by month](images/02_sales.jpg) | ![Profit and loss by discount](images/03_discount.jpg) |
| ![Money earned and lost](images/04_money.jpg) | ![Where big discounts are given](images/05_states.jpg) |
| ![Tables with small and big discounts](images/06_tables.jpg) | |

## The Power BI report

![Sales page of the Superstore report in Power BI](images/powerbi_sales.png)

| Profit page | Quantity page |
|---|---|
| ![Profit page of the Superstore report in Power BI](images/powerbi_profit.png) | ![Quantity page of the Superstore report in Power BI](images/powerbi_quantity.png) |

Each page has the same layout: totals, a state map, categories, sub-categories and the monthly trend, with slicers for year and region. [Download the file](powerbi/Superstore_report.pbix) and open it in Power BI Desktop.

## What's in this repository

| Folder | What it holds |
|---|---|
| [`sql`](sql) | Setup and 14 business questions in MySQL |
| [`report`](report) | Every question with its query, result and meaning |
| [`powerbi`](powerbi) | The Power BI report with the data inside |
| [`docs`](docs) | The interactive story (plain HTML, CSS, JavaScript and WebGL) |
| [`images`](images) | Charts and Power BI screenshots used on this page |

## About the data

- Sample Superstore, the practice dataset that comes with Tableau. It is not a real company.
- One **order line** is one product in one order. The 10,192 lines belong to 5,111 orders.
- Two lines are in the file twice and are counted once here. Power BI counts them twice, so its totals are $380 higher in sales and $24 higher in profit.
- **Margin** is profit divided by sales.
- State borders come from the [US Census Bureau](https://www.census.gov/).

---

**Aditya Vaidya**, data analyst in Pune · [Portfolio](https://adityavaidya-data.github.io/) · [LinkedIn](https://www.linkedin.com/in/aaditya1305)
