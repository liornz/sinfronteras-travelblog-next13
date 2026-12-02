import { Document, Filter, MongoClient, Sort } from 'mongodb';
import 'server-only';
import { commentData } from './types';

export const connectDatabase = async () => {
    const uri = `mongodb+srv://${process.env.MONGODB_USERNAME}:${process.env.MONGODB_PASSWORD}@${process.env.MONGODB_CLUSTERNAME}.avpr6.mongodb.net/${process.env.MONGODB_DATABASE}?retryWrites=true&w=majority`;

    // Timeouts prevent build hangs if MongoDB is unreachable during SSG.

    const client = await MongoClient.connect(uri, {
        connectTimeoutMS: 5000,
        serverSelectionTimeoutMS: 5000,
    });
    return client;
};
export const insertDucument = async (client: MongoClient, collection: string, document: Document) => {
    const db = client.db();
    const result = await db.collection(collection).insertOne(document);
    return result;
};

export const getAllDocuments = async (client: MongoClient, collection: string, filter: Filter<Document>, sort: Sort) => {
    const db = client.db();
    // Only public fields: the email must not reach the page (it ends up in the HTML).
    const documents = await db
        .collection(collection)
        .find(filter, { projection: { name: 1, text: 1, date: 1 } })
        .sort(sort)
        .toArray();

    return documents.map((doc): commentData => ({
        _id: doc._id.toString(),
        name: String(doc.name ?? ''),
        text: String(doc.text ?? ''),
        // Older comments may lack `date`: fall back to the ObjectId's creation time.
        date: (doc.date instanceof Date ? doc.date : doc._id.getTimestamp()).toISOString(),
    }));
};
