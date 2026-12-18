# MERN E-commerce Store - File-by-File Explanation

This project is a full-stack e-commerce web application built using MongoDB, Express.js, React.js, Node.js, and Tailwind CSS. The following sections explain the purpose of each file and the main work performed by it. The backend is explained first, followed by the frontend.

# Part A: Backend

## 1. Server (backend/server.js)

**What it does:** This is the main file of the backend. It starts the server, connects the application to MongoDB, and mounts the API routes.

**Details:** I used Express.js to create the server and express.json() to read JSON data sent in API requests. The cors package allows the React frontend, running on a different port, to send requests to the backend. Only the address stored in CLIENT_URL is allowed.

The file contains these parts:
- GET /api/health checks whether the API is running.
- /api/categories, /api/products, /api/auth, /api/admin, and /api/cart are mounted to their route files.
- A 404 handler returns a "Route not found" message when no route matches.
- A centralized error handler converts errors into clear responses. Duplicate values return 409, invalid IDs return 400, validation errors return 400 with the message, and any other error returns 500. In production mode, the internal error message is hidden.

The server starts listening on the port from the environment settings (or port 5000) only after the MongoDB connection succeeds. If the connection fails, the process exits with an error message.

## 2. Database Connection (backend/config/db.js)

**What it does:** This file connects the application to MongoDB.

**Details:** It uses Mongoose to connect with the MONGO_URI value from the environment settings and prints the connected host and database name. It exports a connectDB function that server.js calls at startup.

## 3. Utilities (backend/utils.js)

**What it does:** This file contains two small helper functions used by many other files.

**Details:**
- slugify: Converts a name such as "Home & Kitchen" into a web-friendly text such as "home-kitchen". The models use it to create the slug field automatically.
- asyncHandler: Wraps an async controller function. If the function throws an error, the error is passed to the centralized error handler, so every controller does not need its own try and catch block.

## 4. Category Model (backend/models/Category.js)

**What it does:** This file defines the structure of category information stored in MongoDB.

**Details:** I used a Mongoose schema with these fields:
- name: Stores the category name. It is required, unique, and trimmed.
- slug: Stores a lowercase, unique web-friendly version of the name. It is generated automatically before validation and updated when the name changes.
- description: Stores an optional description. The default is an empty text.
- image: Stores an image link or local image path. The default is an empty text.
- status: Allowed values are active and inactive. The default is active. Inactive categories are hidden from public browsing.

The schema also enables timestamps. The model is exported as Category.

## 5. Product Model (backend/models/Product.js)

**What it does:** This file defines the structure of product information stored in MongoDB.

**Details:** I used a Mongoose schema with these fields:
- category: Stores a reference (ObjectId) to the Category collection. This field is required. Only the category ID is stored, so renaming a category does not require updating products.
- name: Stores the product name and is required.
- slug: Generated automatically from the name.
- description: Stores the product description.
- price: Stores the price. It is required and cannot be negative.
- image: Stores an image link or local image path.
- stock: Stores the available quantity. It cannot be negative and must be a whole number.
- status: Allowed values are active and inactive. The default is active.

An index on category and status is added so that category product listings are fast. Timestamps are enabled. The model is exported as Product.

## 6. User Model (backend/models/User.js)

**What it does:** This file defines the structure of customer accounts.

**Details:** The fields are:
- name: Required.
- email: Required, unique, trimmed, and converted to lowercase.
- password: Required, with a minimum length of 6. The option select: false hides the password from normal database queries, so it is not sent to the browser by accident.

Before saving, the schema hashes the password using bcrypt with 12 salt rounds. This happens only when the password is changed. The schema also provides a comparePassword method that checks a typed password against the stored hash during login. Timestamps are enabled. The model is exported as User.

## 7. Admin Model (backend/models/Admin.js)

**What it does:** This file defines the structure of admin accounts.

**Details:** It works the same way as the User model, with the same name, email, password hashing, and comparePassword method. It has an additional role field that can only be admin. Admins are stored in a separate collection, so a customer account can never become an admin. Admin accounts are created only by the seed script, and no public admin registration exists.

## 8. Cart Model (backend/models/Cart.js)

**What it does:** This file defines the structure of a customer's shopping cart.

**Details:**
- user: A reference to the User collection. It is required and unique, so every customer has only one cart.
- items: A list of cart items. Each item stores a product reference and a quantity (a positive whole number). MongoDB gives every item its own _id, which is used when updating or removing an item.

The cart does not store prices. Prices are read from the Product collection every time the cart is shown, so the total always uses current database prices. Timestamps are enabled.

## 9. Authentication Middleware (backend/middleware/authMiddleware.js)

**What it does:** This file protects routes. It checks that a user has a valid JWT and checks the user's role.

**Details:** It contains three middleware functions:
- protect: Reads the Authorization header in the format Bearer <token>, verifies the token using JWT_SECRET, and reads the id and role from it. It then loads the matching account from the Admin collection (for the admin role) or the User collection. The account and role are added to the request. If the token is missing, invalid, expired, or the account no longer exists, it returns 401.
- adminOnly: Returns 403 unless the role is admin.
- customerOnly: Returns 403 unless the role is user. It is used on the cart routes.

## 10. Category Controller (backend/controllers/categoryController.js)

**What it does:** This file contains the business logic for categories.

**Details:**
- getCategories: Returns active categories sorted by name.
- getCategory: Validates the ID and returns one active category, or 404 if it does not exist.
- createCategory: Creates a category using only the allowed fields (name, description, image, status).
- updateCategory: Finds the category, applies the allowed changes, and saves it so the slug updates.
- deleteCategory: Counts the products using the category. If any product uses it, the delete is refused with a message. Otherwise the category is deleted.

## 11. Product Controller (backend/controllers/productController.js)

**What it does:** This file contains the business logic for products.

**Details:**
- getProducts: Returns active products. It can filter by the category query parameter. The category name and slug are filled in using populate.
- getProductsByCategory: Returns active products of one category.
- getProduct: Returns one active product with its category details.
- createProduct: Checks that the category exists before creating the product.
- updateProduct: Validates a changed category and saves the changes.
- deleteProduct: Removes the product.

Only allowed fields are copied from the request body, so users cannot set fields they should not control.

## 12. Authentication Controller (backend/controllers/authController.js)

**What it does:** This file handles customer registration and login.

**Details:**
- register: Checks that name, email, and password are provided and that the password has at least 6 characters. It checks whether the email is already registered, creates the user, and returns a JWT with the user's basic details. The password is hashed by the User model.
- login: Finds the user by email, including the hidden password, and checks it with comparePassword. A wrong email or password returns the same message ("Invalid email or password"), so attackers cannot learn which emails exist. A correct login returns a JWT valid for 7 days.
- getProfile: Returns the logged-in customer's basic details.

The token contains the user id and the role user.

## 13. Admin Controller (backend/controllers/adminController.js)

**What it does:** This file handles admin login.

**Details:** The login function works like customer login but uses the Admin model. The token contains the role admin and is valid for 1 day. The getProfile function returns the logged-in admin's details. There is no registration function, because admins are created only by the seed script.

## 14. Cart Controller (backend/controllers/cartController.js)

**What it does:** This file contains the shopping cart logic.

**Details:** A helper function called formatCart fills in the product details for every cart item and calculates lineTotal (price multiplied by quantity), the cart total, and itemCount. Items whose product was deleted are skipped. The prices always come from the database and never from the browser.

The functions are:
- getCart: Returns the logged-in customer's cart.
- addItem: Validates the product ID and quantity (a positive whole number), checks that the product is active and has enough stock, and creates the cart if it does not exist. If the product is already in the cart, the quantity is increased, and the request is refused if the total would be more than the stock.
- updateItem: Sets a new quantity for a cart item after checking the stock.
- removeItem: Removes one item from the cart.
- clearCart: Removes all items from the cart.

Every function finds the cart using the user from the token, so a customer can only access their own cart.

## 15. Route Files (backend/routes/)

**What they do:** These files connect each HTTP method and URL to a controller function and apply the middleware.

**Details:**
- categoryRoutes.js: GET routes are public. POST, PUT, and DELETE use protect and adminOnly.
- productRoutes.js: The same pattern as categories. The /category/:categoryId route is placed before /:id so it is matched correctly.
- authRoutes.js: register and login are public. profile uses protect and customerOnly.
- adminRoutes.js: login is public. profile uses protect and adminOnly.
- cartRoutes.js: protect and customerOnly are applied to all cart routes at once.

## 16. Seed Scripts (backend/seedAdmin.js and backend/seedSample.js)

**What they do:** These files add starting data to the database.

**Details:**
- seedAdmin.js: Connects to MongoDB and creates the first admin using ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD from the environment settings. If the admin already exists, nothing is created. Run it with npm run seed:admin.
- seedSample.js: An optional script that creates three demo categories (Electronics, Fashion, Home & Kitchen) and several demo products. Existing items are skipped. Run it with npm run seed:sample.

## 17. Environment Variables (backend/.env)

**What it does:** This file stores configuration values that the backend needs while running.

**Details:** The project uses these environment variables:
- PORT: The port on which the server runs.
- MONGO_URI: The MongoDB connection string.
- JWT_SECRET: The secret key used to create and verify JWT tokens.
- CLIENT_URL: The frontend address allowed by CORS.
- ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD: The details used by the admin seed script.

The dotenv package loads these values into process.env. The .env file must stay private and must not be uploaded to GitHub. A .env.example file with placeholder values is provided instead.

## 18. Backend Package Configuration (backend/package.json)

**What it does:** This file contains the backend project information, run commands, and required packages.

**Details:** It defines these scripts:
- npm start: Runs the server using node server.js.
- npm run dev: Runs the server using nodemon, which restarts the server when files change.
- npm run seed:admin and npm run seed:sample: Run the seed scripts.

The dependencies are:
- express: Creates the web server and API routes.
- mongoose: Connects to MongoDB and defines models.
- bcryptjs: Hashes passwords and compares login passwords.
- jsonwebtoken: Creates and verifies JWT tokens.
- cors: Allows the frontend to call the API.
- dotenv: Loads environment variables from the .env file.
- nodemon (development only): Restarts the server automatically.

# Part B: Frontend

## 19. HTML Entry Page (frontend/index.html)

**What it does:** This is the only HTML page of the application.

**Details:** It contains an empty div with the id root and a script tag that loads src/main.jsx. React fills the root div with the whole application. The page title is also set here.

## 20. Frontend Package Configuration (frontend/package.json)

**What it does:** This file contains the frontend project information, commands, and required packages.

**Details:** It contains these scripts:
- npm run dev: Starts the Vite development server.
- npm run build: Creates the production build.
- npm run preview: Previews the production build.

The dependencies are:
- react and react-dom: Build the user interface.
- react-router-dom: Handles page navigation without reloading.
- axios: Sends requests to the backend API.
- vite and @vitejs/plugin-react (development): The build tool and development server.
- tailwindcss, postcss, and autoprefixer (development): Provide the styling system.

## 21. Configuration Files (vite.config.js, tailwind.config.js, postcss.config.js, src/index.css)

**What they do:** These files configure the build tools and styling.

**Details:**
- vite.config.js: Enables the React plugin and sets the development port to 5173.
- tailwind.config.js: Tells Tailwind to scan index.html and the files in src for class names.
- postcss.config.js: Runs Tailwind and autoprefixer.
- src/index.css: Imports Tailwind's base, components, and utilities styles.

## 22. Application Entry (frontend/src/main.jsx)

**What it does:** This file starts the React application.

**Details:** It renders the App component inside the root element. The application is wrapped in BrowserRouter, which enables page navigation, and AuthProvider, which shares the login state with every page. The index.css file is imported here.

## 23. App Component (frontend/src/App.jsx)

**What it does:** This file defines the page layout and the routes.

**Details:** The Navbar is displayed on every page. The routes are:
- / shows the Home page.
- /categories/:id shows the Category page.
- /products/:id shows the Product page.
- /cart shows the Cart page.
- /login and /register show the customer login and registration pages.
- /admin/login and /admin show the admin pages, if they are added.
- Any other address shows a "Page not found" message.

## 24. API Helper (frontend/src/api.js)

**What it does:** This file creates the Axios instance used to communicate with the backend.

**Details:** The base URL is http://localhost:5000/api, or the value of VITE_API_URL if it is set. A request interceptor reads the token from localStorage and adds the header Authorization: Bearer <token> to every request, so pages do not attach the token themselves. If the admin pages are added, a second instance named adminApi works the same way using the separate adminToken. The getError function extracts a readable message from a failed request.

## 25. Auth Context (frontend/src/context/AuthContext.jsx)

**What it does:** This file shares the logged-in customer's information with every page.

**Details:** It stores the user in state and reads the saved user from localStorage on startup, so the login stays after refreshing the page. It provides these functions:
- login: Sends the email and password to /auth/login and saves the token and user.
- register: Sends the name, email, and password to /auth/register and saves the token and user.
- logout: Removes the token and user from localStorage and from state.

Pages use the useAuth hook to read this information.

## 26. Navbar Component (frontend/src/components/Navbar.jsx)

**What it does:** This file displays the top navigation bar.

**Details:** It shows the shop name, and links to Home and Cart. If a customer is logged in, it shows a greeting and a Logout button. Otherwise it shows Login and Register links. After logout, the user is sent to the Home page.

## 27. Product Card Component (frontend/src/components/ProductCard.jsx)

**What it does:** This file displays one product tile and is reused on the Home and Category pages.

**Details:** It shows the product image inside a fixed-shape box, the name, the category name, the price, and a green "In stock" or red "Out of stock" label. If the product has no image, a "No image" placeholder is shown. The whole tile links to the product details page. The file also exports formatPrice, which formats a number as an Indian rupee price such as ₹1,499.

## 28. Home Page (frontend/src/pages/Home.jsx)

**What it does:** This is the main page of the storefront.

**Details:** It requests the categories and products at the same time. It shows a loading message while waiting and an error message if the request fails. It then displays the category tiles, each linking to its category page, and a grid of all active products.

## 29. Category Page (frontend/src/pages/Category.jsx)

**What it does:** This page shows the products of one category.

**Details:** It reads the category ID from the address, then requests the category details and the products of that category. It shows the category name and description, a "Back to home" link, and a grid of product cards. If the category has no products, a message is shown. The data is loaded again whenever the ID changes.

## 30. Product Page (frontend/src/pages/Product.jsx)

**What it does:** This page shows one product's full details.

**Details:** It shows the image, name, price, description, and stock information. The customer can choose a quantity (minimum 1) and click Add to cart. If the customer is not logged in, they are sent to the login page. Otherwise the product ID and quantity are sent to /cart/items. A success message with a link to the cart, or the backend's error message (for example, not enough stock), is displayed. If the product is out of stock, the quantity box and button are hidden.

## 31. Cart Page (frontend/src/pages/Cart.jsx)

**What it does:** This page shows and manages the logged-in customer's cart.

**Details:** If the customer is not logged in, they are sent to the login page. Otherwise the cart is loaded from the backend. Each item shows the image, name, unit price, quantity buttons (plus and minus), the line total, and a Remove button. The page also has a Clear cart button, the item count, and the cart total.

Every action (update, remove, clear) is sent to the backend, and the backend returns the new full cart, which replaces the cart on the screen. This means the totals always come from the server. If the server returns 401 (an expired login), the customer is logged out and sent to the login page. The button below the total is labelled Continue shopping and sends the customer to the Home page, because checkout is not part of this project yet.

## 32. Login and Register Pages (frontend/src/pages/Login.jsx and Register.jsx)

**What they do:** These pages provide the customer login and registration forms.

**Details:** Each form keeps the typed values in state. On submit, the page calls login or register from the auth context. On success, the customer is sent to the Home page. On failure, the backend's message is shown in red. The submit button is disabled while the request is running, so the form cannot be sent twice. The registration form requires a password of at least 6 characters.

## 33. Admin Pages (frontend/src/pages/AdminLogin.jsx and Admin.jsx) - optional

**What they do:** These optional pages let the admin manage the catalog from the browser.

**Details:**
- AdminLogin.jsx: A login form that sends the details to /admin/login and saves the admin token separately from the customer token.
- Admin.jsx: A dashboard with a form to add a category, a form to add a product (the category is chosen from a list), and a list of products with a Delete button. If the token is missing or the server returns 401 or 403, the admin is sent back to the admin login page.

The admin pages are not required by the original project guide. The guide lists an admin dashboard as a future enhancement, and the same work can be done using Postman.


# How the Files Work Together

1. backend/package.json and frontend/package.json list the packages and commands needed by each part.
2. backend/.env provides the port, MongoDB connection string, JWT secret, and admin details.
3. server.js starts the backend, connects to MongoDB, and sends each request to the correct route file.
4. The route files apply authMiddleware.js where needed and call the controller functions.
5. The controllers use the models (Category, Product, User, Admin, Cart) to read and write data in MongoDB.
6. In the frontend, index.html loads main.jsx, which starts React with the router and the auth context.
7. App.jsx decides which page to show, and each page uses api.js to call the backend.
8. The interceptor in api.js attaches the saved token, so the middleware can identify the customer or admin.
9. Responses are shown by the pages and components, which are styled with Tailwind CSS.

Together, these files provide category-wise product browsing, customer registration and login, token-based route protection, admin-managed catalog APIs, and a shopping cart with server-calculated totals.
Video# https://drive.google.com/file/d/1rUZHf4UalpRTf0XvtKU63-5JUOjJpatI/view?usp=sharing
