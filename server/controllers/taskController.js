import { connection, collectionName } from "../config/dbConfig.js";
import { ObjectId } from "mongodb";

export const addTask = async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);

  const result = await collection.insertOne(req.body);

  res.send({ success: !!result });
};

export const getTasks = async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);

  const result = await collection.find().toArray();

  res.send({ success: true, result });
};

export const getSingleTask = async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);

  const result = await collection.findOne({
    _id: new ObjectId(req.params.id),
  });

  res.send({ success: true, result });
};

export const updateTask = async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);

  await collection.updateOne(
    { _id: new ObjectId(req.params.id) },
    {
      $set: {
        title: req.body.title,
        description: req.body.description,
      },
    },
  );

  res.send({ success: true });
};

export const deleteTask = async (req, res) => {
  const db = await connection();
  const collection = db.collection(collectionName);

  const result = await collection.deleteOne({
    _id: new ObjectId(req.params.id),
  });

  res.send({ success: result.deletedCount > 0 });
};
