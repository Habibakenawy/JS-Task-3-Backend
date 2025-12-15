const path = require("node:path");
const fs = require("node:fs");
const { createGzip } = require("node:zlib");
const http = require("node:http");
const { json } = require("node:stream/consumers");
let port = 3000;

//Part1: Core Modules

//1
// const src = path.resolve("./big.txt");
// const readStream=fs.createReadStream(src,{encoding:'utf-8',highWaterMark:20 });
// readStream.on("data",chunck=>{
// console.log("===");
// console.log(chunck);
// console.log("===");
// })

//2
// const src=path.resolve('./source.txt');
// const dest = path.resolve("./dest.txt");
// const writeStream= fs.createWriteStream(dest);
// const readStream=fs.createReadStream(src,{encoding:'utf-8',highWaterMark:20 });
// readStream.on("data",chunck=>{
// console.log("===");
// console.log(chunck);
// writeStream.write(chunck);
// console.log("===");
// })

//3
// const data_file=path.resolve("./data.txt");
// const readStream_zipp=fs.createReadStream(data_file,{encoding:'utf-8',highWaterMark:20 });
// const destZIPPath=path.resolve("./dest.txt.gz");
// const zip = createGzip();
// const writeZipStream=fs.createWriteStream(destZIPPath);
// readStream_zipp.pipe(zip).pipe(writeZipStream);

//Part2: Simple CRUD Operations Using HTTP
function listen() {
  return httpServer.listen(port, "127.0.0.1", () => {
    console.log(`Server is running on port ${port}`);
  });
}

const httpServer = http.createServer((req, res) => {
  console.log({ req });
  const { url, method } = req;
  console.log({ url, method });
  const usersFile = path.resolve("./users.json");
  if (url === "/" && method === "GET") {
    //welcome page
    res.writeHead(200, { "content-type": "text/html" });
    res.write("<h1>Welcome Page</h1>");
    res.end();
  } else if (url === "/user" && method === "POST") {
    //1
    //add user
    let body = "";
    req.on("data", (chunck) => {
      body += chunck;
    }); //bstlm el request elly feeh data  fel body w b7wlha l string
    req.on("end", () => {
      const newUser = JSON.parse(body); //7wlt el string l json
      fs.readFile(usersFile, (err, data) => {
        if (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          return res.end(
            JSON.stringify({ message: "Error Reading JSON File" })
          );
        }
        const users = JSON.parse(data);
        const exists = users.some((user) => user.email == newUser.email);
        if (exists) {
          res.writeHead(400, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ message: "Email already exists." }));
        } else {
          users.push(newUser);
          fs.writeFile(usersFile, JSON.stringify(users), (err) => {
            if (err) {
              res.writeHead(500, { "Content-Type": "application/json" });
              return res.end(
                JSON.stringify({ message: "Error Writing JSON File" })
              );
            }
          });
          res.writeHead(201, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "User added successfully." }));
        }
      });
    }); //b3d m 5dt kol el data
  } else if (url.startsWith("/user/") && method === "PATCH") {
    //2
    //Update user
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const { pathname } = parsedUrl;
    console.log(pathname);

    const segments = pathname.split("/");
    const id = segments[2];
    console.log(id);
    const userId = Number(id);
    let body = "";
    req.on("data", (chunck) => {
      body += chunck;
    });
    req.on("end", () => {
      const newUserData = JSON.parse(body); //7wlt el string l json
      fs.readFile(usersFile, (err, data) => {
        if (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          return res.end(
            JSON.stringify({ message: "Error Reading JSON File" })
          );
        }
        const users = JSON.parse(data);

        if (userId >= 0 && userId < users.length) {
          if (newUserData.name !== undefined) {
            users[userId].name = newUserData.name;
          }
          if (newUserData.age !== undefined) {
            users[userId].age = newUserData.age;
          }
          if (newUserData.email !== undefined) {
            users[userId].email = newUserData.email;
          }
          fs.writeFile(usersFile, JSON.stringify(users), (err) => {
            if (err) {
              res.writeHead(500, { "Content-Type": "application/json" });
              return res.end(
                JSON.stringify({ message: "Error Writing JSON File" })
              );
            }
          });
          const updatedField = Object.keys(newUserData)[0];
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              message: `User ${updatedField} updated successfully.`,
            })
          );
        } else {
          res.writeHead(400, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ message: "User ID not Found." }));
        }
      });
    }); //b3d m 5dt kol el data
  } else if (url.startsWith("/user/") && method === "DELETE") {
    //3
    //Delete User
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const { pathname } = parsedUrl;
    console.log(pathname);
    const segments = pathname.split("/");
    const id = segments[2];
    const userId = Number(id);
    fs.readFile(usersFile, (err, data) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "Error Reading JSON File" }));
      }
      const users = JSON.parse(data);

      if (userId >= 0 && userId < users.length) {
        users.splice(userId, 1);
        fs.writeFile(usersFile, JSON.stringify(users), (err) => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            return res.end(
              JSON.stringify({ message: "Error Writing JSON File" })
            );
          }
        });
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            message: `User deleted successfully.`,
          })
        );
      } else {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "User ID not Found." }));
      }
    });
  } else if (url === "/user" && method === "GET") {
    //4
    //Get ALL users
    fs.readFile(usersFile, (err, data) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "Error Reading JSON File" }));
      }
      const users = JSON.parse(data);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          users,
        })
      );
    });
  } else if (url.startsWith("/user/") && method === "GET") {
    //5
    //get user by id
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const { pathname } = parsedUrl;
    console.log(pathname);
    const segments = pathname.split("/");
    const id = segments[2];
    const userId = Number(id);

    fs.readFile(usersFile, (err, data) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "Error Reading JSON File" }));
      }
      const users = JSON.parse(data);
      console.log(users[userId]);
      const user = users[userId];
      if (userId >= 0 && userId < users.length) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            user,
          })
        );
      } else {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "User ID not Found." }));
      }
    });
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  }
});
listen();

httpServer.on("error", (error) => {
  console.log(error);
  if (error.code === "EADDRINUSE") {
    ++port;
    listen();
  } else {
    httpServer.close();
  }
});

//Part3: Node Internals
//1
//The Event Loop is the system that allows Node.js to run non-blocking code.
// It keeps checking if there are finished tasks (like file reading or timers) and then executes their callbacks when the main code is done.

//2
// Libuv is a C library used by Node.js to handle asynchronous operations.
// It manages the event loop, thread pool, file system tasks, and network operations.

//3
// Node.js sends asynchronous tasks (like reading files or timers) to Libuv.
// When the task finishes, its callback is placed in a queue, and the event loop runs it when the call stack is empty.


// //4
// Call Stack: Executes JavaScript code line by line.
// Event Queue: Holds callbacks waiting to be executed.
// Event Loop: Moves callbacks from the queue to the call stack when it’s free.

//5
// The thread pool is a group of worker threads used for heavy tasks like file system and crypto operations.
// You can set its size using this command in cmd:
// UV_THREADPOOL_SIZE=4 //4 is an example

//6
// Blocking code stops execution until it finishes.
// Non-blocking code runs in the background and does not stop the program.
// Node.js prefers non-blocking code to handle many requests efficiently.
