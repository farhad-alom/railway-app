import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Payment {
    _id: ObjectId;

    bookingId: ObjectId;

    provider: string;

    providerTransactionId: string;

    providerValidationId: string;

    status: string;

    amount: {
        amountMinor: number;
        currency: string;
    };

    receivedAt: Date;

    createdAt: Date;

    updatedAt: Date;
}


export const paymentsCollection = db.collection<Payment>('payments');