const users = [
  { id: 1, name: "王小明", role: "admin" },
  { id: 2, name: "陳小華", role: "user" },
];

const getUsers = (req, res) => {
  res.json({ success: true, data: users });
};

const createUser = (req, res) => {
  const { name, role } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: "請提供名字" });
  }
  const newUser = { id: users.length + 1, name, role: role || "user" };
  users.push(newUser);
  res.status(201).json({ success: true, data: newUser });
};

module.exports = { getUsers, createUser };
