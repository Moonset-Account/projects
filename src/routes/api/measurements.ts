import { prisma } from "~/server/db";
import { APIEvent, json } from "@solidjs/start/server";
import { calculateBMI } from "~/lib/utils";

export async function GET(event: APIEvent) {
  try {
    const url = new URL(event.request.url);
    const clientId = url.searchParams.get("clientId");
    
    if (!clientId) {
      return json({ error: "Client ID is required" }, { status: 400 });
    }
    
    const measurements = await prisma.bodyMeasurement.findMany({
      where: { clientId },
      orderBy: { measuredAt: "desc" },
    });
    
    return json(measurements, { status: 200 });
  } catch (error) {
    console.error("Error fetching measurements:", error);
    return json({ error: "Failed to fetch measurements" }, { status: 500 });
  }
}

export async function POST(event: APIEvent) {
  try {
    const body = await event.request.json();
    const {
      clientId,
      weight,
      height,
      bodyFat,
      muscleMass,
      waist,
      hip,
      chest,
      shoulder,
      armLeft,
      armRight,
      thighLeft,
      thighRight,
      calfLeft,
      calfRight,
      restingHR,
      bloodPressureSystolic,
      bloodPressureDiastolic,
      flexibility,
      endurance,
      strengthUpper,
      strengthLower,
      frontPhoto,
      sidePhoto,
      backPhoto,
      notes,
      measuredAt,
    } = body;
    
    const bmi = calculateBMI(weight, height);
    
    const measurement = await prisma.bodyMeasurement.create({
      data: {
        clientId,
        weight,
        height,
        bodyFat,
        muscleMass,
        bmi,
        waist,
        hip,
        chest,
        shoulder,
        armLeft,
        armRight,
        thighLeft,
        thighRight,
        calfLeft,
        calfRight,
        restingHR,
        bloodPressureSystolic,
        bloodPressureDiastolic,
        flexibility,
        endurance,
        strengthUpper,
        strengthLower,
        frontPhoto,
        sidePhoto,
        backPhoto,
        notes,
        measuredAt: measuredAt ? new Date(measuredAt) : new Date(),
      },
    });
    
    return json(measurement, { status: 201 });
  } catch (error) {
    console.error("Error creating measurement:", error);
    return json({ error: "Failed to create measurement" }, { status: 500 });
  }
}

export async function PUT(event: APIEvent) {
  try {
    const body = await event.request.json();
    const {
      id,
      weight,
      height,
      bodyFat,
      muscleMass,
      waist,
      hip,
      chest,
      shoulder,
      armLeft,
      armRight,
      thighLeft,
      thighRight,
      calfLeft,
      calfRight,
      restingHR,
      bloodPressureSystolic,
      bloodPressureDiastolic,
      flexibility,
      endurance,
      strengthUpper,
      strengthLower,
      frontPhoto,
      sidePhoto,
      backPhoto,
      notes,
      measuredAt,
    } = body;
    
    const bmi = weight && height ? calculateBMI(weight, height) : undefined;
    
    const measurement = await prisma.bodyMeasurement.update({
      where: { id },
      data: {
        weight,
        height,
        bodyFat,
        muscleMass,
        bmi,
        waist,
        hip,
        chest,
        shoulder,
        armLeft,
        armRight,
        thighLeft,
        thighRight,
        calfLeft,
        calfRight,
        restingHR,
        bloodPressureSystolic,
        bloodPressureDiastolic,
        flexibility,
        endurance,
        strengthUpper,
        strengthLower,
        frontPhoto,
        sidePhoto,
        backPhoto,
        notes,
        measuredAt: measuredAt ? new Date(measuredAt) : undefined,
      },
    });
    
    return json(measurement, { status: 200 });
  } catch (error) {
    console.error("Error updating measurement:", error);
    return json({ error: "Failed to update measurement" }, { status: 500 });
  }
}

export async function DELETE(event: APIEvent) {
  try {
    const url = new URL(event.request.url);
    const id = url.searchParams.get("id");
    
    if (!id) {
      return json({ error: "Measurement ID is required" }, { status: 400 });
    }
    
    await prisma.bodyMeasurement.delete({
      where: { id },
    });
    
    return json({ message: "Measurement deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error deleting measurement:", error);
    return json({ error: "Failed to delete measurement" }, { status: 500 });
  }
}
