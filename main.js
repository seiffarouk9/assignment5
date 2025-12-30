const mysql2 = require("mysql2");
const express = require("express");
const e = require("express");
const app = express();
const port = 3000;

const db = mysql2.createConnection({
  host: "127.0.0.1", // 'localhost'
  port: 3306,
  database: "retail_store",
  user: "root",
  password: "",
});

db.connect((error) => {
  if (error) {
    console.error("Error connecting to the database:", error);
  } else {
    console.log("DB connected successfully");
  }
});


// 1- Create the required tables for the retail store database based on the tables structure and relationships



app.get("/create-tables", (req, res) => {
  const suppliers = `
    CREATE TABLE IF NOT EXISTS Suppliers (
      SupplierID INT AUTO_INCREMENT PRIMARY KEY,
      SupplierName TEXT,
      ContactNumber TEXT
    )`;

  const products = `
    CREATE TABLE IF NOT EXISTS Products (
      ProductID INT AUTO_INCREMENT PRIMARY KEY,
      ProductName TEXT,
      Price DECIMAL(10,2),
      StockQuantity INT,
      SupplierID INT,
      FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
    )`;

  const sales = `
    CREATE TABLE IF NOT EXISTS Sales (
      SaleID INT AUTO_INCREMENT PRIMARY KEY,
      ProductID INT,
      QuantitySold INT,
      SaleDate DATE,
      FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
    )`;

  db.query(suppliers);
  db.query(products);
  db.query(sales);

  res.send("Tables Created Successfully");
});


// 2- Add a column “Category” to the Products table



app.get("/add-category", (req, res) => {
  db.query("ALTER TABLE Products ADD COLUMN Category TEXT", (error, result) => {
    if (error) {
      return res
        .status(500)
        .json({ message: "Error adding Category column: ", error });
    } else {
      return res
        .status(200)
        .json({ message: "Category column added successfully" });
    }
  });
});


// 3- Remove the “Category” column from Products



app.get("/remove-category", (req, res) => {
  db.query("ALTER TABLE Products DROP COLUMN Category", (error, result) => {
    if (error) {
      return res
        .status(500)
        .json({ message: "Error removing Category column: ", error });
    } else {
      return res
        .status(200)
        .json({ message: "Category column removed successfully" });
    }
  });
});


// 4- Change “ContactNumber” column in Suppliers to VARCHAR (15)



app.get("/contactnumber", (req, res) => {
  db.query(
    "ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)",
    (error, result) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error modifying ContactNumber column: ", error });
      } else {
        return res
          .status(200)
          .json({ message: "ContactNumber column modified successfully" });
      }
    }
  );
});



// 5- Add a NOT NULL constraint to ProductName



app.get("/not-null-productname", (req, res) => {
  db.query(
    "ALTER TABLE Products MODIFY COLUMN ProductName TEXT NOT NULL",
    (error, result) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error adding NOT NULL constraint: ", error });
      } else {
        return res
          .status(200)
          .json({ message: "NOT NULL constraint added successfully" });
      }
    }
  );
});


// 6- a. Add a supplier with the name 'FreshFoods' and contact number '01001234567'
//b. Insert the following three products, all provided by 'FreshFoods':
//i. 'Milk' with a price of 15.00 and stock quantity of 50
//ii. 'Bread' with a price of 10.00 and stock quantity of 30
//iii. 'Eggs' with a price of 20.00 and stock quantity of 40
//c. Add a record for the sale of 2 units of 'Milk' made on '2025-05-20'



app.post("/add-supplier", (req, res) => {
  db.query(
    "INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES ('FreshFoods', '01001234567')",
    (error, result) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error adding supplier: ", error });
      } else {
        return res.status(200).json({ message: "Supplier added successfully" });
      }
    }
  );
});


///////////////////////////////// b- /////////////////////////////////////////



app.post("/add-products", (req, res) => {
  const products = `insert into Products (ProductName, Price, StockQuantity, SupplierID) 
      values ('Milk',15,50,1),('Bread',10,30,1),('Eggs',20,40,1) `;
  db.query(products, (error, result) => {
    if (error) {
      return res
        .status(500)
        .json({ message: "Error adding products: ", error });
    } else {
      return res.status(200).json({ message: "Products added successfully" });
    }
  });
});


///////////////////////////////// c- /////////////////////////////////////////



app.post("/add-sale", (req, res) => {
  db.query(
    "INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (1, 2, '2025-05-20')",
    (error, result) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error adding sale record: ", error });
      } else {
        return res
          .status(200)
          .json({ message: "Sale record added successfully" });
      }
    }
  );
});


// 7- Update the price of 'Bread' to 25.00



app.put("/update-bread-price", (req, res) => {
  db.query(
    "UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'",
    (error, result) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error updating bread price: ", error });
      } else {
        return res
          .status(200)
          .json({ message: "Bread price updated successfully" });
      }
    }
  );
});


// 8- Delete the product 'Eggs'


app.delete("/delete-eggs", (req, res) => {
  db.query(
    "DELETE FROM Products WHERE ProductName = 'Eggs'",
    (error, result) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error deleting Eggs product: ", error });
      } else {
        return res
          .status(200)
          .json({ message: "Eggs product deleted successfully" });
      }
    }
  );
});


// 9- Retrieve the total quantity sold for each product



app.get("/total-sold", (req, res) => {
  db.query(
    `SELECT p.ProductName, SUM(s.QuantitySold) AS TotalSold
     FROM Products p
     LEFT JOIN Sales s ON p.ProductID=s.ProductID
     GROUP BY p.ProductName`,
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error retrieving total quantity sold: ", error });
      } else {
        return res.status(200).json({ data: results });
      }
    }
  );
});


// 10- Get the product with the highest stock



app.get("/highest-stock", (req, res) => {
  db.query(
    "SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1",
    (error, results) => {
      if (error) {
        return res.status(500).json({
          message: "Error retrieving product with highest stock: ",
          error,
        });
      } else {
        return res.status(200).json({ data: results });
      }
    }
  );
});


// 11- Find suppliers with names starting with 'F'



app.get("/suppliers-f", (req, res) => {
  db.query(
    "SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'",
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error retrieving suppliers: ", error });
      } else {
        return res.status(200).json({ data: results });
      }
    }
  );
});


// 12- Show all products that have never been sold



app.get("/never-sold", (req, res) => {
  db.query(
    `SELECT p.ProductName
     FROM Products p
     LEFT JOIN Sales s ON p.ProductID=s.ProductID
     WHERE s.ProductID IS NULL`,
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error retrieving never sold products: ", error });
      } else {
        return res.status(200).json({ data: results });
      }
    }
  );
});



// 13- Get all sales along with product name and sale date



app.get("/sales-details", (req, res) => {
  db.query(
    `SELECT p.ProductName, s.QuantitySold, s.SaleDate
     FROM Sales s
     JOIN Products p ON s.ProductID=p.ProductID`,
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ message: "Error retrieving sales details: ", error });
      } else {
        return res.status(200).json({ data: results });
      }
    }
  );
});


// 14- Create a user “store_manager” and give them SELECT, INSERT, and UPDATE permissions on all tables



app.get("/create-store-manager", (req, res) => {
  const createUser = `CREATE USER 'store_manager'@'%' IDENTIFIED BY 'manager123'`;
  const grantPermissions =
    "GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'%'";
  db.query(createUser, (error, result) => {
    if (error) {
      return res.status(500).json({ message: "Error creating user: ", error });
    } else {
      db.query(grantPermissions, (error, result) => {
        if (error) {
          return res
            .status(500)
            .json({ message: "Error granting permissions: ", error });
        } else {
          return res.status(200).json({
            message:
              "User store_manager created and permissions granted successfully",
          });
        }
      });
    }
  });
});


// 15- Revoke UPDATE permission from “store_manager”



app.get("/revoke-update,", (req, res) => {
  const revokePermissions =
    "REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'%'";
  db.query(revokePermissions, (error, result) => {
    if (error) {
      return res
        .status(500)
        .json({ message: "Error revoking permissions: ", error });
    } else {
      return res.status(200).json({
        message: "UPDATE permission revoked successfully from store_manager",
      });
    }
  });
});


// 16-Grant DELETE permission to “store_manager” only on the Sales table



app.get("/grant-delete-sales", (req, res) => {
  const grantDeletePermission = `GRANT DELETE ON retail_store.Sales TO 'store_manager'@'%'`;
  db.query(grantDeletePermission, (error, result) => {
    if (error) {
      return res
        .status(500)
        .json({ message: "Error granting DELETE permission: ", error });
    } else {
      return res
        .status(200)
        .json({
          message:
            "DELETE permission granted successfully on Sales table to store_manager",
        });
    }
  });
});

app.listen(port, () => console.log(`Example app listening on port ${port}`));
