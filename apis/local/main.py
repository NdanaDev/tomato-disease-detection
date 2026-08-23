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

# treatment recommendations for each disease
treatment_recommendations = {
    'Bacterial-spot': {
        'description': 'Bacterial disease causing dark brown spots with yellow halos on leaves and fruit.',
        'treatments': [
            'Remove and destroy infected plant parts immediately',
            'Apply copper-based bactericides (Copper hydroxide or Copper sulfate)',
            'Spray with Streptomycin antibiotic (if approved in your region)',
            'Improve air circulation by spacing plants properly',
            'Avoid overhead watering - use drip irrigation instead',
            'Rotate crops - do not plant tomatoes in same location for 2-3 years'
        ],
        'prevention': [
            'Use disease-resistant varieties',
            'Sanitize tools and equipment regularly',
            'Remove plant debris at end of season',
            'Avoid working with plants when wet'
        ]
    },
    'Early-blight': {
        'description': 'Fungal disease with concentric ring patterns on lower leaves, spreads upward.',
        'treatments': [
            'Apply fungicides: Chlorothalonil, Mancozeb, or Copper-based products',
            'Remove infected lower leaves to reduce spread',
            'Spray every 7-10 days during wet weather',
            'Use organic options: Neem oil or Bacillus subtilis',
            'Mulch around plants to prevent soil splash',
            'Ensure adequate spacing for air circulation'
        ],
        'prevention': [
            'Plant resistant varieties',
            'Stake and prune plants for better airflow',
            'Water at base of plant, avoid wetting foliage',
            'Apply preventive fungicide early in season'
        ]
    },
    'Healthy': {
        'description': 'Plant is healthy with no signs of disease.',
        'treatments': [
            'No treatment needed - continue current care routine',
            'Maintain consistent watering schedule',
            'Ensure proper fertilization (balanced NPK)',
            'Monitor regularly for early signs of problems'
        ],
        'prevention': [
            'Keep up good cultural practices',
            'Maintain soil pH between 6.0-6.8',
            'Provide adequate sunlight (6-8 hours daily)',
            'Continue regular inspection for pests and diseases'
        ]
    },
    'Late-blight': {
        'description': 'Serious fungal disease causing water-soaked lesions. Can destroy entire crop quickly.',
        'treatments': [
            'URGENT: Remove and destroy all infected plants immediately',
            'Apply fungicides: Chlorothalonil, Mancozeb, or Metalaxyl',
            'Spray preventively every 5-7 days in cool, wet conditions',
            'Do NOT compost infected material - burn or bag it',
            'Consider destroying entire crop if severely infected',
            'Notify nearby farmers to prevent spread'
        ],
        'prevention': [
            'Plant resistant varieties (Mountain Magic, Defiant PHR)',
            'Ensure excellent air circulation',
            'Avoid overhead irrigation completely',
            'Monitor weather - fungus thrives in cool (50-70°F) humid conditions'
        ]
    },
    'Leaf-mold': {
        'description': 'Fungal disease with yellow patches on upper leaf surface and olive-green mold underneath.',
        'treatments': [
            'Improve greenhouse ventilation if growing indoors',
            'Apply fungicides: Chlorothalonil or Mancozeb',
            'Remove heavily infected leaves',
            'Reduce humidity levels below 85%',
            'Increase spacing between plants',
            'Use fans to improve air circulation in greenhouses'
        ],
        'prevention': [
            'Plant resistant varieties (many modern hybrids)',
            'Maintain low humidity in greenhouses',
            'Prune lower leaves for better airflow',
            'Water early in day so foliage dries quickly'
        ]
    },
    'Mosaic-virus': {
        'description': 'Viral disease causing mottled yellow-green patterns and distorted leaves.',
        'treatments': [
            'NO CURE - Remove and destroy infected plants immediately',
            'Disinfect tools with 10% bleach solution between plants',
            'Control aphids and whiteflies (virus vectors) with insecticidal soap',
            'Remove nearby weeds that harbor the virus',
            'Do not touch healthy plants after handling infected ones',
            'Wash hands thoroughly when moving between plants'
        ],
        'prevention': [
            'Use virus-resistant varieties',
            'Control insect vectors (aphids, thrips, whiteflies)',
            'Start with certified disease-free transplants',
            'Avoid tobacco use near plants (Tobacco Mosaic Virus)',
            'Use reflective mulches to deter aphids'
        ]
    },
    'Septoria-leaf-spot': {
        'description': 'Fungal disease with small circular spots with gray centers and dark borders.',
        'treatments': [
            'Apply fungicides: Chlorothalonil, Mancozeb, or Copper-based',
            'Remove infected lower leaves promptly',
            'Mulch soil to prevent spore splash from rain',
            'Space plants 24-36 inches apart',
            'Spray every 7-14 days during wet periods',
            'Stake plants to keep foliage off ground'
        ],
        'prevention': [
            'Rotate crops with non-solanaceous plants',
            'Clean up all plant debris at season end',
            'Water at soil level only',
            'Apply preventive fungicide when conditions favor disease'
        ]
    },
    'Yellow-leaf-curl-virus': {
        'description': 'Viral disease causing upward leaf curling, yellowing, and stunted growth.',
        'treatments': [
            'NO CURE - Remove infected plants to prevent spread',
            'Control whiteflies (primary vector) immediately:',
            '  - Use yellow sticky traps',
            '  - Spray insecticidal soap or neem oil',
            '  - Apply systemic insecticides (Imidacloprid) if severe',
            'Use reflective mulch to repel whiteflies',
            'Install fine mesh screens in greenhouses',
            'Destroy infected plants - do not compost'
        ],
        'prevention': [
            'Plant resistant varieties (TY varieties)',
            'Use insect-proof mesh (50-mesh) in greenhouses',
            'Eliminate weeds that harbor whiteflies',
            'Plant trap crops away from tomatoes',
            'Apply preventive insecticide treatments for whiteflies'
        ]
    }
}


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

    # get treatment recommendations for the predicted disease
    recommendations = treatment_recommendations.get(pred_class, {})

    return {
        'pred_class': pred_class,
        'pred_conf': float(pred_conf),
        'description': recommendations.get('description', ''),
        'treatments': recommendations.get('treatments', []),
        'prevention': recommendations.get('prevention', [])
    }


if __name__ == '__main__':
    uvicorn.run(app, host='localhost', port=8000)
