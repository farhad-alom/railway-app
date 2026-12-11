import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";



export interface Train {
    _id: string;
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string; // e.g. "08:30"
    arrivalTime: string;   // e.g. "17:45"
    timezone: string;      // e.g. "Asia/Dhaka"
    fare: {
        amountMinor: number;
        currency: "BDT";
    };
    capacity: 100;
    confirmedCount: number;
    createdAt: string;
    updatedAt: string;
}

export const trainCollection = db.collection<Train>('trains')

// // ইনসার্ট করার সময় _id ঐচ্ছিক রাখার জন্য (ছবির নিচের নোট অনুযায়ী)
// export type NewTrain = OptionalId<Train>;