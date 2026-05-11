import os
import sys
from pathlib import Path
from decimal import Decimal

# Add parent directory to path to allow imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.app import create_app
from backend.extensions.database import db
from backend.models.procurement import VendorProfile, ProcurementItem
from backend.models.user import User, UserRole

def seed_database():
    app = create_app('development')
    with app.app_context():
        # Check if admin/vendor exists
        vendor_user = User.query.filter_by(username='fasal_vendor').first()
        if not vendor_user:
            vendor_user = User(
                username='fasal_vendor',
                email='vendor@gmail.com',
                full_name='Fasal Sathi Official Vendor',
                role=UserRole.SHOPKEEPER
            )
            vendor_user.set_password('Vendor123!')
            db.session.add(vendor_user)
            db.session.commit()
            print("Created vendor user.")

        vendor_profile = VendorProfile.query.filter_by(user_id=vendor_user.id).first()
        if not vendor_profile:
            vendor_profile = VendorProfile(
                user_id=vendor_user.id,
                company_name='Fasal Sathi Verified Store',
                registration_id='FS-VEND-001',
                is_verified=True,
                rating=4.9
            )
            db.session.add(vendor_profile)
            db.session.commit()
            print("Created vendor profile.")

        # Check items
        if ProcurementItem.query.count() == 0:
            items = [
                ProcurementItem(
                    vendor_id=vendor_profile.id,
                    name='Premium Urea Fertilizer (50kg)',
                    category='Fertilizers',
                    base_price=266.50,
                    unit='bag',
                    stock=500,
                    volume_pricing='[{"min": 10, "price": 260}, {"min": 50, "price": 255}]'
                ),
                ProcurementItem(
                    vendor_id=vendor_profile.id,
                    name='High-Yield Wheat Seeds (Sharbati)',
                    category='Seeds',
                    base_price=3500.00,
                    unit='quintal',
                    stock=200,
                    volume_pricing='[{"min": 5, "price": 3400}]'
                ),
                ProcurementItem(
                    vendor_id=vendor_profile.id,
                    name='Organic Pesticide Neem Oil (1L)',
                    category='Pesticides',
                    base_price=450.00,
                    unit='bottle',
                    stock=1000,
                    volume_pricing='[]'
                ),
                ProcurementItem(
                    vendor_id=vendor_profile.id,
                    name='Drip Irrigation Kit (1 Acre)',
                    category='Equipment',
                    base_price=15000.00,
                    unit='kit',
                    stock=50,
                    volume_pricing='[]'
                ),
                ProcurementItem(
                    vendor_id=vendor_profile.id,
                    name='Soybean Seeds JS 9560 (30kg)',
                    category='Seeds',
                    base_price=2100.00,
                    unit='bag',
                    stock=150,
                    volume_pricing='[{"min": 10, "price": 2000}]'
                )
            ]
            db.session.add_all(items)
            db.session.commit()
            print("Successfully seeded 5 products to the store.")
        else:
            print("Store already has products, skipping seed.")

if __name__ == '__main__':
    seed_database()
