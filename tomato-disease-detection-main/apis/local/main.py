# importing packages
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from io import BytesIO
import numpy as np
import keras
import uvicorn
import os

app = FastAPI()  # creating FastAPI instance

# allowing requests from port 3000
origins = [
    'http://localhost',
    'http://localhost:3000'
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

# Load model directly (no Docker needed)
MODEL_PATH = os.path.join(os.path.dirname(__file__), '../../models/tomato-disease-detection-model.h5')
model = keras.models.load_model(MODEL_PATH, compile=False)

# declaring class names
class_names = ['Bacterial-spot', 'Early-blight', 'Healthy', 'Late-blight',
               'Leaf-mold', 'Mosaic-virus', 'Septoria-leaf-spot', 'Yellow-leaf-curl-virus']


# testing connection
@app.get('/ping')
async def ping():  # asynchronous and non-blocking
    return 'Ready!'


# predicting image
@app.post('/predict')
async def predict(file: UploadFile = File(...)):
    file_bytes = await file.read()  # preventing blocking
    img = Image.open(BytesIO(file_bytes))  # converting bytes to image
    img = img.resize((256, 256))  # resize to model input size
    img_array = np.array(img)  # converting image to numpy array
    img_batch = np.expand_dims(img_array, axis=0)  # creating image batch for prediction

    # image prediction using loaded model
    predictions = model.predict(img_batch)
    pred = predictions[0]

    pred_class = class_names[np.argmax(pred)]  # getting predicted class
    pred_conf = np.max(pred)  # getting prediction confidence
    return {
        'pred_class': pred_class,
        'pred_conf': float(pred_conf)
    }


if __name__ == '__main__':
    uvicorn.run(app, host='localhost', port=8000)
