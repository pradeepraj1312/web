package com.mediassist.backend.config;

import com.mediassist.backend.model.Food;
import com.mediassist.backend.model.Medicine;
import com.mediassist.backend.repository.FoodRepository;
import com.mediassist.backend.repository.MedicineRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final FoodRepository foodRepository;
    private final MedicineRepository medicineRepository;

    public DataInitializer(
            FoodRepository foodRepository,
            MedicineRepository medicineRepository
    ) {
        this.foodRepository = foodRepository;
        this.medicineRepository = medicineRepository;
    }

    @Override
    public void run(String... args) {
        seedFoods();
        seedMedicines();
    }

    private void seedFoods() {
        List<Food> defaultFoods = List.of(
                createFood("Rice", 130.0, 2.7, 28.2, 0.3, "Steamed white rice provides quick energy; pair with fiber and protein for balanced glucose response."),
                createFood("Brown Rice", 111.0, 2.6, 23.0, 0.9, "Whole grain rich in fiber, magnesium, and B vitamins for sustained energy."),
                createFood("Chapati", 297.0, 9.8, 55.8, 3.7, "Whole-wheat flatbread offering complex carbohydrates and dietary fiber."),
                createFood("Oats", 389.0, 16.9, 66.3, 6.9, "Rich in beta-glucan soluble fiber that supports heart health and cholesterol balance."),
                createFood("Quinoa", 120.0, 4.4, 21.3, 1.9, "Complete plant protein containing all nine essential amino acids and fiber."),
                createFood("Idli", 156.0, 4.9, 31.2, 0.8, "Steamed fermented rice and lentil cake that is light on digestion and low in fat."),
                createFood("Dosa", 168.0, 3.9, 29.0, 3.7, "Fermented crepe made from rice and urad dal; moderate portion with sambar for extra protein."),
                createFood("Poha", 130.0, 2.6, 26.5, 1.5, "Flattened rice dish; add peanuts and vegetables for protein and micronutrients."),
                createFood("Upma", 150.0, 3.8, 25.0, 3.9, "Semolina breakfast dish; best balanced with vegetables and controlled oil."),
                createFood("Egg", 155.0, 13.0, 1.1, 11.0, "High-biological-value protein source rich in choline, vitamin B12, and vitamin D."),
                createFood("Chicken Breast", 165.0, 31.0, 0.0, 3.6, "Lean protein source ideal for muscle repair and satiety with minimal saturated fat."),
                createFood("Grilled Salmon", 208.0, 20.4, 0.0, 13.4, "Excellent source of omega-3 fatty acids (EPA/DHA) supporting cardiovascular and brain health."),
                createFood("Paneer", 265.0, 18.3, 1.2, 20.8, "Fresh cottage cheese high in protein and calcium; watch portion size if limiting saturated fat."),
                createFood("Dal", 116.0, 9.0, 20.1, 0.4, "Cooked lentils rich in plant protein, iron, folate, and gut-friendly fiber."),
                createFood("Chickpeas", 164.0, 8.9, 27.4, 2.6, "High-fiber legume supporting steady blood sugar and digestive health."),
                createFood("Tofu", 76.0, 8.1, 1.9, 4.8, "Low-calorie soy protein containing calcium and isoflavones."),
                createFood("Greek Yogurt", 59.0, 10.0, 3.6, 0.4, "Probiotic-rich dairy high in protein and calcium for gut and bone health."),
                createFood("Milk", 61.0, 3.2, 4.8, 3.3, "Balanced source of calcium, vitamin B12, and protein."),
                createFood("Broccoli", 34.0, 2.8, 6.6, 0.4, "Cruciferous vegetable high in vitamin C, vitamin K, and antioxidants."),
                createFood("Spinach", 23.0, 2.9, 3.6, 0.4, "Leafy green packed with iron, folate, magnesium, and lutein."),
                createFood("Carrot", 41.0, 0.9, 9.6, 0.2, "Rich in beta-carotene (vitamin A precursor) supporting eye and immune health."),
                createFood("Tomato", 18.0, 0.9, 3.9, 0.2, "Low-calorie source of lycopene and vitamin C."),
                createFood("Sweet Potato", 86.0, 1.6, 20.1, 0.1, "Complex carbohydrate rich in vitamin A, potassium, and fiber."),
                createFood("Apple", 52.0, 0.3, 13.8, 0.2, "Whole fruit containing pectin fiber and polyphenols; eat with skin for maximum fiber."),
                createFood("Banana", 89.0, 1.1, 22.8, 0.3, "Convenient source of potassium, vitamin B6, and quick-release carbohydrates."),
                createFood("Orange", 47.0, 0.9, 11.8, 0.1, "Citrus fruit high in vitamin C and flavonoids."),
                createFood("Blueberries", 57.0, 0.7, 14.5, 0.3, "Antioxidant-dense berries supporting vascular and cognitive health."),
                createFood("Mango", 60.0, 0.8, 15.0, 0.4, "Vitamin A and C rich tropical fruit; moderate portions recommended for glycemic control."),
                createFood("Avocado", 160.0, 2.0, 8.5, 14.7, "Heart-healthy monounsaturated fats, potassium, and fiber."),
                createFood("Almonds", 579.0, 21.2, 21.6, 49.9, "Nutrient-dense tree nut rich in vitamin E, magnesium, and healthy fats; stick to small handfuls."),
                createFood("Walnuts", 654.0, 15.2, 13.7, 65.2, "Rich in plant-based omega-3 (ALA) fatty acids; calorie-dense so measure portions."),
                createFood("Peanut Butter", 588.0, 25.1, 20.0, 50.4, "Energy-dense spread with protein and healthy fats; choose unsweetened varieties."),
                createFood("Biryani", 190.0, 8.5, 22.0, 7.5, "Spiced rice and protein dish; balance portion size with raita or salad."),
                createFood("Pizza", 266.0, 11.4, 33.3, 9.7, "Higher in refined carbs, sodium, and saturated fat; enjoy occasionally with a side salad."),
                createFood("Burger", 295.0, 17.0, 24.0, 14.0, "Calorie- and sodium-rich fast food; opt for grilled fillings and extra vegetables."),
                createFood("French Fries", 312.0, 3.4, 41.4, 14.7, "Deep-fried potato snack high in energy and sodium; limit portion frequency.")
        );

        for (Food food : defaultFoods) {
            if (foodRepository.findByFoodNameIgnoreCase(food.getFoodName()).isEmpty()) {
                foodRepository.save(food);
            }
        }
    }

    private void seedMedicines() {
        List<Medicine> defaultMedicines = List.of(
                createMedicine(
                        "Paracetamol",
                        "Acetaminophen (Paracetamol) 500 mg / 650 mg",
                        "Used for mild-to-moderate pain relief (headache, toothache, muscle aches) and fever reduction.",
                        "Generally well tolerated at recommended doses; rare allergic rash or nausea.",
                        "Do not exceed maximum daily dose (typically 4,000 mg/day for adults) and avoid combining with other acetaminophen-containing medicines to prevent liver injury."
                ),
                createMedicine(
                        "Ibuprofen",
                        "Ibuprofen 200 mg / 400 mg (NSAID)",
                        "Used to reduce fever, inflammation, joint pain, menstrual cramps, and minor injuries.",
                        "Stomach upset, heartburn, nausea, dizziness, or fluid retention.",
                        "Take with food or milk. Avoid in active stomach ulcers, severe kidney disease, or late pregnancy unless directed by a physician."
                ),
                createMedicine(
                        "Amoxicillin",
                        "Amoxicillin Trihydrate 250 mg / 500 mg (Penicillin Antibiotic)",
                        "Treats bacterial infections such as ear infections, sinusitis, throat infections, and urinary tract infections.",
                        "Mild diarrhea, nausea, stomach discomfort, or skin rash.",
                        "Complete the full prescribed course even if symptoms improve early. Do not use if you have a known penicillin allergy."
                ),
                createMedicine(
                        "Azithromycin",
                        "Azithromycin 250 mg / 500 mg (Macrolide Antibiotic)",
                        "Used for bacterial respiratory infections, skin infections, and certain ENT infections.",
                        "Nausea, abdominal cramping, loose stools, or mild headache.",
                        "Take exactly as prescribed and inform your doctor about heart rhythm conditions or interacting medications."
                ),
                createMedicine(
                        "Metformin",
                        "Metformin Hydrochloride 500 mg / 850 mg / 1000 mg",
                        "First-line medication to help control blood sugar levels in type 2 diabetes mellitus.",
                        "Gastrointestinal upset, bloating, nausea, or metallic taste (often improves when taken with meals).",
                        "Take with meals. Periodic kidney function and vitamin B12 monitoring is commonly advised by physicians."
                ),
                createMedicine(
                        "Atorvastatin",
                        "Atorvastatin Calcium 10 mg / 20 mg / 40 mg (Statin)",
                        "Lowers LDL cholesterol and triglycerides to reduce cardiovascular event risk.",
                        "Mild muscle aches, joint discomfort, or digestive upset.",
                        "Report unexplained severe muscle pain or dark urine promptly. Avoid excessive grapefruit juice."
                ),
                createMedicine(
                        "Omeprazole",
                        "Omeprazole 20 mg / 40 mg (Proton Pump Inhibitor)",
                        "Reduces stomach acid to treat GERD, acid reflux, gastritis, and peptic ulcers.",
                        "Headache, mild abdominal pain, constipation, or flatulence.",
                        "Best taken 30–60 minutes before breakfast. Long-term use should be periodically reviewed with your doctor."
                ),
                createMedicine(
                        "Pantoprazole",
                        "Pantoprazole Sodium 40 mg (Proton Pump Inhibitor)",
                        "Manages gastroesophageal reflux disease (GERD), erosive esophagitis, and acid-related stomach discomfort.",
                        "Headache, nausea, mild diarrhea, or vitamin B12 / magnesium depletion with prolonged use.",
                        "Swallow tablet whole before a meal; do not crush or chew enteric-coated tablets."
                ),
                createMedicine(
                        "Cetirizine",
                        "Cetirizine Hydrochloride 10 mg (Second-Generation Antihistamine)",
                        "Relieves allergic rhinitis symptoms, sneezing, watery eyes, itching, and hives.",
                        "Mild drowsiness, dry mouth, or fatigue in sensitive individuals.",
                        "Use caution when driving or operating machinery until you know how it affects alertness; avoid alcohol."
                ),
                createMedicine(
                        "Montelukast",
                        "Montelukast Sodium 10 mg (Leukotriene Receptor Antagonist)",
                        "Used for preventive management of asthma and relief of seasonal allergic rhinitis.",
                        "Headache, mild stomach discomfort, or occasional sleep disturbances.",
                        "Not intended for acute asthma attacks. Report mood or behavioral changes to a healthcare provider."
                ),
                createMedicine(
                        "Losartan",
                        "Losartan Potassium 25 mg / 50 mg (ARB)",
                        "Treats high blood pressure (hypertension) and protects kidney function in diabetic nephropathy.",
                        "Dizziness on standing, mild fatigue, or elevated blood potassium.",
                        "Do not use during pregnancy. Monitor blood pressure and kidney/electrolyte labs as advised."
                ),
                createMedicine(
                        "Amlodipine",
                        "Amlodipine Besylate 5 mg / 10 mg (Calcium Channel Blocker)",
                        "Lowers high blood pressure and helps prevent chest pain (angina).",
                        "Ankle swelling (edema), flushing, mild dizziness, or palpitations.",
                        "Take at the same time daily and rise slowly from sitting to avoid lightheadedness."
                ),
                createMedicine(
                        "Levothyroxine",
                        "Levothyroxine Sodium 25 mcg / 50 mcg / 100 mcg",
                        "Thyroid hormone replacement for hypothyroidism.",
                        "Usually none at the correct dose; excess dosing may cause palpitations, sweating, or anxiety.",
                        "Take on an empty stomach with water 30–60 minutes before breakfast, separated from calcium or iron supplements by 4 hours."
                ),
                createMedicine(
                        "Aspirin",
                        "Acetylsalicylic Acid 75 mg / 81 mg / 325 mg",
                        "Low-dose antiplatelet therapy for cardiovascular protection, or higher doses for pain and fever.",
                        "Stomach irritation, heartburn, or easy bruising.",
                        "Increases bleeding risk; avoid combining with other NSAIDs or blood thinners without medical supervision."
                ),
                createMedicine(
                        "Salbutamol",
                        "Salbutamol (Albuterol) 100 mcg/puff Inhaler",
                        "Fast-acting bronchodilator for relief of acute bronchospasm in asthma and COPD.",
                        "Mild hand tremor, increased heart rate, or nervousness after inhalation.",
                        "Seek urgent medical care if rescue inhaler use increases rapidly or does not relieve breathing difficulty."
                ),
                createMedicine(
                        "Vitamin D3",
                        "Cholecalciferol (Vitamin D3) 1000 IU / 60,000 IU",
                        "Supports calcium absorption, bone mineral density, and immune function in vitamin D deficiency.",
                        "Well tolerated at recommended doses; excessive intake may elevate blood calcium.",
                        "Take with a fat-containing meal for optimal absorption and follow lab-guided dosing."
                ),
                createMedicine(
                        "Ferrous Sulfate",
                        "Elemental Iron / Ferrous Sulfate 325 mg",
                        "Treats and prevents iron-deficiency anemia.",
                        "Dark stools, constipation, mild nausea, or abdominal cramping.",
                        "Keep out of reach of children. Vitamin C aids absorption; avoid taking with tea, coffee, or calcium supplements."
                ),
                createMedicine(
                        "Clopidogrel",
                        "Clopidogrel Bisulfate 75 mg (Antiplatelet)",
                        "Prevents blood clots in patients with coronary artery disease, recent stents, or stroke history.",
                        "Easy bruising, nosebleeds, or prolonged bleeding from minor cuts.",
                        "Do not stop abruptly without cardiology guidance; inform surgeons and dentists before procedures."
                ),
                createMedicine(
                        "Glimepiride",
                        "Glimepiride 1 mg / 2 mg (Sulfonylurea)",
                        "Stimulates insulin release to help lower blood sugar in type 2 diabetes.",
                        "Low blood sugar (hypoglycemia), mild weight gain, or dizziness.",
                        "Take just before or with the first main meal; do not skip meals to avoid hypoglycemia."
                ),
                createMedicine(
                        "Lisinopril",
                        "Lisinopril 5 mg / 10 mg / 20 mg (ACE Inhibitor)",
                        "Treats hypertension, heart failure, and improves survival after myocardial infarction.",
                        "Dry persistent cough, dizziness, or elevated potassium levels.",
                        "Contraindicated in pregnancy. Seek immediate care if facial or lip swelling occurs."
                ),
                createMedicine(
                        "Dolo 650",
                        "Paracetamol (Acetaminophen) 650 mg",
                        "Commonly prescribed for fever, body aches, viral fevers, and acute pain relief.",
                        "Generally mild; rare skin rash or gastric irritation.",
                        "Monitor total daily paracetamol intake from all medications to stay within safe hepatic limits."
                ),
                createMedicine(
                        "Augmentin",
                        "Amoxicillin 500 mg + Clavulanic Acid 125 mg",
                        "Broad-spectrum antibiotic for sinus, respiratory, skin, dental, and urinary bacterial infections.",
                        "Diarrhea, nausea, or mild abdominal discomfort.",
                        "Take at the start of a meal to reduce stomach upset and complete the full prescribed duration."
                )
        );

        for (Medicine medicine : defaultMedicines) {
            if (medicineRepository.findByMedicineNameIgnoreCase(medicine.getMedicineName()).isEmpty()) {
                medicineRepository.save(medicine);
            }
        }
    }

    private Food createFood(
            String name,
            double calories,
            double protein,
            double carbs,
            double fat,
            String note
    ) {
        Food food = new Food();
        food.setFoodName(name);
        food.setCaloriesPer100g(calories);
        food.setProteinPer100g(protein);
        food.setCarbohydratesPer100g(carbs);
        food.setFatPer100g(fat);
        food.setHealthNote(note);
        return food;
    }

    private Medicine createMedicine(
            String name,
            String composition,
            String uses,
            String sideEffects,
            String safetyInformation
    ) {
        Medicine medicine = new Medicine();
        medicine.setMedicineName(name);
        medicine.setComposition(composition);
        medicine.setUses(uses);
        medicine.setSideEffects(sideEffects);
        medicine.setSafetyInformation(safetyInformation);
        return medicine;
    }
}
