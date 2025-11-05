import { NextRequest, NextResponse } from "next/server"
import FormData from "form-data"
import axios from "axios"

const COLAB_API_URL = process.env.SECRET_COLAB_API_URL || ""

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("image") as File

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer())

    // Create FormData with correct file structure
    const fd = new FormData()
    fd.append("image", buffer, {
      filename: file.name || "upload.jpg",
      contentType: file.type || "image/jpeg", // preserves mimetype
    })

    // Send multipart/form-data to Colab Flask API
    const response = await axios.post(COLAB_API_URL, fd, {
      headers: {
        ...fd.getHeaders(),
      },
      responseType: "arraybuffer", // Get back binary image data
    })

    // Return annotated image back to frontend
    return new NextResponse(response.data, {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Disposition": 'inline; filename="predicted.jpg"',
      },
    })
  } catch (error) {
    console.error("Error processing image:", error)
    return NextResponse.json({ error: "Failed to process image" }, { status: 500 })
  }
}
