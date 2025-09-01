import passport from "passport";
import GoogleStrategy from "passport-google-oauth20";
import connection from "../Database/database.js";
import { config } from "dotenv";

config();

passport.serializeUser((user, done) => {
  done(null, user.userId);
});

passport.deserializeUser((id, done) => {
  const searchQuery = "SELECT * from User WHERE userId=?";
  connection.query(searchQuery, [id], (err, results) => {
    if (err) console.log(err.message);
    else {
      done(null, results[0]);
    }
  });
});

function run() {
  passport.use(
    new GoogleStrategy(
      {
        callbackURL: "/auth/google/redirect",
        clientID: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
      },
      (accessToken, refreshToken, profile, done) => {
        console.log(profile.photos[0].value);
        if (profile?.id) {
          connection.on("error", (err) => {
            console.log(err);
          });
          const searchQuery = "SELECT * from User WHERE username=?";
          connection.query(
            searchQuery,
            [profile.displayName],
            (err, results) => {
              if (err) {
                console.log(err.message);
              } else if (results[0]?.username) {
                console.log(results);
                console.log("username already exists");
                done(null, results[0]);
              } else {
                const insertQuery =
                  "INSERT INTO User VALUES(DEFAULT,?); SELECT * FROM User WHERE userId = LAST_INSERT_ID();";
                connection.query(
                  insertQuery,
                  [profile.displayName, profile.displayName],
                  (err, results) => {
                    if (err) {
                      console.log(err.stack);
                    } else {
                      console.log("New User Created");
                      console.log(results[1][0]);
                      done(null, results[1][0]);
                    }
                  }
                );
              }
            }
          );
        }
      }
    )
  );
}

run();
export default run;
