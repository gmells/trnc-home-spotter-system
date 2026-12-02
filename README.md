# TRNC HOME SPOTTER SYSTEM

  _This system aims to create a real estate web application for the TRNC(Turkish Republic of  Northern Cyprus)_

## <a name="introduction">:star2: Introduction</a>

This is a Real estate web apllication designed to ease the property search process for users. It highlights the effective use of the MERN stack, including a private chat between tenants and landlords.

## <a name="video">:movie_camera: Video (file had to clipped as it was too large) </a>

https://github.com/user-attachments/assets/1222c2af-5305-46dd-9fa0-49e4c9d0a93e

https://github.com/user-attachments/assets/aaf13297-c6a1-424b-ac08-6e41314d2052

https://github.com/user-attachments/assets/a7e42c8b-2375-4cf4-809f-00d3ea423b1e

https://github.com/user-attachments/assets/5cd7c783-08d6-4af5-b430-eaba15f8d27f


## <a name="tech-stack">:gear: Tech Stack</a>

- MongoDB
- Express.js
- React.js
- Node.js
- Firebase
- Insomnia
- Vite
- Tailwind CSS

## <a name="features">:star_struck: Features</a>

👉 **Elegantly Designed Search bar with Enhanced Filtering Methods**: Filter search results by sale, rent, furnished, discount, parking space etc.

👉 **Customisable Profile Section**: A profile section where you can upload properties, view property listings, edit and even delete properties with a customisable profile picture.

👉 **User Authentication**: Engage with other functionalities in the application by loggin in throught the sign-in/sign-up button, google authentication available.

👉 **Completely Responsive**: Consistent access and optimal viewing on any device with a fully responsive design that adapts to different screen sizes.

👉 **Comment Section**: A interactive section where users can engage, share insights on properties viewed and also give remarks.

👉 **Private Chat with the Landlord**: Message a property's owner privately from the listing; all your conversations are under Profile → My chats.


## <a name="learning-tasks">:nerd_face: Learning Tasks</a>
- [x] 📔 **:old_key: Advanced Authentication**: I learnt how to implement JWT, Firebase, and Google OAuth for secure and seamless user access.
- [x] 📔 **:house_with_garden: Real-world CRUD Operations**: I learnt how to Create, read, update, and delete property listings using MongoDB.
- [x] 📔 **:wink: User-friendly Features**: Learnt how to enhance the user experience with image uploads, property listing management, and more.
- [x] 📔 **:rocket: Advanced Search Functionality**: I learnt how to apply cutting-edge search features to help users find what they're looking for.
- [x] 📔 **:globe_with_meridians: Deployment on Render**: Also learnt how to deploy MERN Stack on the 'render' platform.



## <a name="quick-start">🤸 Quick Start</a>

Follow these steps to set up the project locally on your machine.

**Prerequisites**

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/en) 20.19 or newer (the client uses Vite 8), with npm
- A MongoDB database: a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a local `mongod`
- For Google sign-in and image uploads: the Firebase project `trnchomespotter` (or your own Firebase project with Authentication → Google and Storage enabled)

**Cloning the Repository**

```bash
git clone https://github.com/gmells/trnc-home-spotter-system.git
cd trnc-home-spotter-system
```

**Installation**

```bash
npm install
npm install --prefix client
```

**Environment variables**

Copy the examples and fill them in. Never commit the real `.env` files (they are git-ignored).

```bash
cp .env.example .env
cp client/.env.example client/.env
```

| File | Variable | What it is |
| --- | --- | --- |
| `.env` | `MONGODB` | MongoDB connection string |
| `.env` | `JWT_SECRET` | Any long random string; signs the login cookie |
| `.env` | `FIREBASE_PROJECT_ID` | Firebase project id (`trnchomespotter`); the server checks Google sign-in tokens against it |
| `.env` | `PORT` | Optional, defaults to 3000 |
| `client/.env` | `VITE_FIREBASE_API_KEY` | The Firebase web API key from the Firebase console |

**Running the Project (development)**

Run the API and the React client in two terminals:

```bash
npm run dev                 # API on http://localhost:3000 (restarts on changes)
npm run dev --prefix client # React app on http://localhost:5173, proxies /api to the API
```

Open http://localhost:5173.

**Tests and lint**

```bash
npm test      # API tests against a throwaway in-memory MongoDB (no .env needed)
npm run lint  # ESLint for the React client
```

The first `npm test` downloads a MongoDB binary for the in-memory server, which takes a minute.

**Production build**

```bash
npm run build   # installs everything and builds the client into client/dist
npm start       # serves the API and the built client on PORT
```

On Render (or any Node host): build command `npm run build`, start command `npm start`, and set the `.env` variables in the host's environment settings, with `NODE_ENV=production` so the login cookie is marked Secure.

**Upgrading an existing database**

Comments used to allow only one comment per username. If your database was created before that fix, drop the old unique index once, in `mongosh`:

```js
db.comments.dropIndex("username_1")
```

## <a name="chat">💬 Private chat with the landlord</a>

A signed-in user can open any listing that isn't theirs and choose **Chat with landlord**. That opens a private conversation with the listing's owner; both of them find it under **Profile → My chats**. New messages appear within a few seconds without a refresh. Only the two people in a chat can read it or post to it.

# Project structure

```bash
./
|-- api
|   |-- app.js            # the Express app (routes, static client, error handler)
|   |-- index.js          # connects to MongoDB and starts the server
|   |-- controllers       # auth, chat, comment, property, user
|   |-- models            # chat, comment, property, user
|   |-- routes            # auth, chat, comment, property, user
|   |-- utility           # error.js, firebase.js (Google token check), query.js, verification.js (session)
|-- client
|   |-- src
|   |   |-- components    # Comments, Contact, Header, Logo, OAuth, Privacy, PropertyCard
|   |   |-- pages         # About, Chats, CreateProperty, Home, Profile, Property, Search, SignIn, SignUp, UpdateProperty, ViewChat
|   |   |-- redux         # store.js, user/userSlice.js
|   |   |-- App.jsx, firebase.js, index.css, main.jsx
|-- documents             # graduation poster and report
|-- tests                 # API tests (node --test)
|-- .env.example
|-- package.json
```
