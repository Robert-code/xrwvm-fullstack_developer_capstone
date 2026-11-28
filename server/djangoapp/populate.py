from .models import CarMake, CarModel

def initiate():
    catalog = {
        'Nissan': ('Japanese automobile manufacturer', {
            'Pathfinder': 'SUV', 'Qashqai': 'SUV', 'XTRAIL': 'SUV'
        }),
        'Mercedes': ('German luxury automobile manufacturer', {
            'A-Class': 'HATCHBACK', 'C-Class': 'SEDAN', 'E-Class': 'SEDAN'
        }),
        'Audi': ('German luxury automobile manufacturer', {
            'A4': 'SEDAN', 'A5': 'COUPE', 'A6': 'SEDAN'
        }),
        'Kia': ('South Korean automobile manufacturer', {
            'Sorrento': 'SUV', 'Carnival': 'WAGON', 'Cerato': 'SEDAN'
        }),
        'Toyota': ('Japanese automobile manufacturer', {
            'Corolla': 'SEDAN', 'Camry': 'SEDAN', 'Kluger': 'SUV'
        })
    }

    for make_name, (description, models) in catalog.items():
        make, _ = CarMake.objects.get_or_create(
            name=make_name,
            defaults={'description': description}
        )
        for model_name, car_type in models.items():
            CarModel.objects.get_or_create(
                car_make=make,
                name=model_name,
                defaults={'type': car_type, 'year': 2023}
            )

    print("Makes:", CarMake.objects.count())
    print("Models:", CarModel.objects.count())
