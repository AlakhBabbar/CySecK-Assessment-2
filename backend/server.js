import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// utils
const genId = () => Date.now();
const genPin = () => Math.floor(100000 + Math.random() * 900000);

// in memory data
let emps = [
    { id: 1, name: "admin", pin: 111111 },
    { id: 2, name: "employee 1", pin: 222222 },
    { id: 3, name: "employee 2", pin: 333333 },
    { id: 4, name: "employee 3", pin: 444444 },
    { id: 5, name: "employee 4", pin: 555555 }
];

let revs = [
    {
        id: 1,
        title: "Perfromance review 1",
        empId: 2,
        assignedTo: [3]
    },
    {
        id: 2,
        title: "Perfromance review 2",
        empId: 3,
        assignedTo: [2]
    },
    {
        id: 3,
        title: "Perfromance review 3",
        empId: 4,
        assignedTo: [2]
    },
    {
        id: 4,
        title: "Perfromance review 4",
        empId: 5,
        assignedTo: [2]
    }
];

let fb = [];


// basic auth console only
const checkAuth = (req) => {
    const userId = Number(req.headers["x-user"]);

    const user = emps.find(e => e.id === userId);

    if (!user) {
        console.log("auth fail");
        return null;
    }

    console.log("auth ok:", user.name);
    return user;
};


// login
app.post("/login", (req, res) => {
    let { name, pin } = req.body;
    pin = Number(pin);

    const user = emps.find(e => e.name === name && e.pin === pin);

    if (!user) {
        console.log("login fail:", name);
        return res.status(401).json({ error: "Invalid credentials" });
    }


    console.log("login:", user.name);

    res.json({
        id: user.id,
        name: user.name
    });
});


// employee apis (emp)

// get all
app.get("/emps", (req, res) => {
    checkAuth(req);
    res.json(emps);
});

// add
app.post("/emps", (req, res) => {
    const user = checkAuth(req);
    if (!user) return res.status(401).send("no auth");

    const { name } = req.body;
    if (!name) return res.status(400).send("name req");

    const newEmp = {
        id: genId(),
        name,
        pin: genPin()
    };

    emps.push(newEmp);
    res.json(newEmp);
});


// update emp
app.put("/emps/:id", (req, res) => {
    const user = checkAuth(req);
    if (!user) return res.status(401).send("no auth");

    const id = Number(req.params.id);
    const { name, pin } = req.body;

    const emp = emps.find(e => e.id === id);
    if (!emp) return res.status(404).send("not found");

    if (name) emp.name = name;
    if (pin) emp.pin = Number(pin);

    res.json(emp);
});

// delete
app.delete("/emps/:id", (req, res) => {
    const user = checkAuth(req);
    if (!user) return res.status(401).send("no auth");

    const id = Number(req.params.id);

    emps = emps.filter(e => e.id !== id);

    res.send("deleted");
});


// review api

// get all
app.get("/revs", (req, res) => {
    checkAuth(req);
    res.json(revs);
});

// create
app.post("/revs", (req, res) => {
    const user = checkAuth(req);
    if (!user) return res.status(401).send("no auth");

    const { title, empId, assignedTo } = req.body;

    if (!title || !empId) return res.status(400).send("missing");

    const newRev = {
        id: genId(),
        title,
        empId,
        assignedTo: assignedTo || []
    };

    revs.push(newRev);
    res.json(newRev);
});


// edit review
app.put("/revs/:id", (req, res) => {
    const user = checkAuth(req);
    if (!user) return res.status(401).send("no auth");

    const id = Number(req.params.id);
    const { title, empId, assignedTo } = req.body;

    const rev = revs.find(r => r.id === id);
    if (!rev) return res.status(404).send("not found");

    if (title) rev.title = title;
    if (empId) rev.empId = Number(empId);
    if (assignedTo) rev.assignedTo = assignedTo;

    res.json(rev);
});

// revs asgined to an enp
app.get("/my-revs/:empId", (req, res) => {
    const user = checkAuth(req);
    if (!user) return res.status(401).send("no auth");

    const empId = Number(req.params.empId);

    const data = revs
        .filter(r => r.assignedTo.includes(empId))
        .map(r => {
            const emp = emps.find(e => e.id === r.empId);
            return { ...r, empName: emp ? emp.name : "Unknown" };
        });

    res.json(data);
});


// feedback api

// get feedback for review
app.get("/fb/:reviewId", (req, res) => {
    checkAuth(req);

    const reviewId = Number(req.params.reviewId);

    const data = fb.filter(f => f.reviewId === reviewId);

    res.json(data);
});

// submit feedback
app.post("/fb", (req, res) => {
    const user = checkAuth(req);
    if (!user) return res.status(401).send("no auth");

    const { reviewId, fromId, text } = req.body;

    if (!reviewId || !fromId || !text) {
        return res.status(400).send("missing");
    }

    const already = fb.find(
        f => f.reviewId === reviewId && f.fromId === fromId
    );

    if (already) return res.status(400).send("already given");

    const newFb = {
        id: genId(),
        reviewId,
        fromId,
        text
    };

    fb.push(newFb);
    res.json(newFb);
});

app.listen(PORT, () => {
    console.log("server running on " + PORT);
});