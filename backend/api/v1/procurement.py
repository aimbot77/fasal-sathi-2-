from flask import Blueprint, request, jsonify
from backend.extensions import db
from backend.services.procurement_service import ProcurementService
from backend.services.audit_service import AuditService
from backend.models.procurement import ProcurementItem, BulkOrder
from auth_utils import token_required

procurement_bp = Blueprint('procurement', __name__)

@procurement_bp.route('/items', methods=['GET'])
def list_items():
    category = request.args.get('category')
    query = ProcurementItem.query
    if category:
        query = query.filter_by(category=category)
    
    items = query.all()
    return jsonify({
        'status': 'success',
        'data': [
            {
                'id': i.id,
                'name': i.name,
                'category': i.category,
                'base_price': i.base_price,
                'image_url': i.image_url,
                'vendor_id': i.vendor_id,
                'vendor_name': i.vendor.company_name if hasattr(i, 'vendor') and i.vendor else 'Unknown',
                'vendor_rating': i.vendor.rating if hasattr(i, 'vendor') and i.vendor else 5.0
            } for i in items
        ]
    }), 200

@procurement_bp.route('/items', methods=['POST'])
@token_required
def add_item(current_user):
    if current_user['role'] != 'shopkeeper':
        return jsonify({'status': 'error', 'message': 'Only shopkeepers can add items'}), 403
        
    data = request.get_json()
    if not data or 'name' not in data or 'base_price' not in data or 'category' not in data:
        return jsonify({'status': 'error', 'message': 'Missing name, base_price, or category'}), 400
        
    from backend.models.procurement import VendorProfile
    vendor = VendorProfile.query.filter_by(user_id=current_user['user_id']).first()
    if not vendor:
        return jsonify({'status': 'error', 'message': 'Vendor profile not found. Please complete your seller registration.'}), 404
        
    new_item = ProcurementItem(
        vendor_id=vendor.id,
        name=data['name'].strip(),
        category=data['category'].strip(),
        base_price=float(data['base_price']),
        image_url=data.get('image_url')
    )
    
    db.session.add(new_item)
    db.session.commit()
    
    return jsonify({
        'status': 'success',
        'message': 'Item added successfully',
        'data': {
            'id': new_item.id,
            'name': new_item.name,
            'category': new_item.category,
            'base_price': new_item.base_price,
            'image_url': new_item.image_url
        }
    }), 201

@procurement_bp.route('/orders', methods=['POST'])
@token_required
def place_order(current_user):
    data = request.get_json()
    if not data or 'item_id' not in data or 'quantity' not in data:
        return jsonify({'status': 'error', 'message': 'Missing fields'}), 400
        
    order, error = ProcurementService.create_order(
        buyer_id=current_user.id,
        item_id=data['item_id'],
        quantity=data['quantity'],
        address=data.get('address', 'Primary Farm Location')
    )
    
    if error:
        return jsonify({'status': 'error', 'message': error}), 500
        
    AuditService.log_action(
        action="PLACE_PROCUREMENT_ORDER",
        user_id=current_user.id,
        resource_type="BULK_ORDER",
        resource_id=str(order.id),
        meta_data={"item_id": data['item_id'], "quantity": data['quantity'], "total": float(order.total_amount)}
    )
    
    return jsonify({
        'status': 'success',
        'data': {'order_id': order.id, 'total_amount': order.total_amount}
    }), 201

@procurement_bp.route('/orders/<int:order_id>', methods=['GET'])
@token_required
def get_order(current_user, order_id):
    order = BulkOrder.query.get_or_404(order_id)
    if order.buyer_id != current_user.id:
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 403
        
    history = ProcurementService.get_order_history(order_id)
    return jsonify({
        'status': 'success',
        'data': {
            'id': order.id,
            'status': order.status,
            'history': [{'to': h.to_status, 'at': h.timestamp.isoformat()} for h in history]
        }
    }), 200

@procurement_bp.route('/orders/me', methods=['GET'])
@token_required
def get_my_orders(current_user):
    orders = BulkOrder.query.filter_by(buyer_id=current_user.id).order_by(BulkOrder.created_at.desc()).all()
    return jsonify({
        'status': 'success',
        'data': [
            {
                'id': o.id,
                'item_id': o.item_id,
                'item_name': o.item.name if hasattr(o, 'item') and o.item else 'Unknown Item',
                'quantity': o.quantity,
                'total_amount': o.total_amount,
                'status': o.status,
                'created_at': o.created_at.isoformat() if o.created_at else None
            } for o in orders
        ]
    }), 200

@procurement_bp.route('/vendors/<int:vendor_id>/feedback', methods=['POST'])
@token_required
def submit_feedback(current_user, vendor_id):
    from backend.models.procurement import VendorFeedback, VendorProfile
    
    data = request.get_json()
    if not data or 'rating' not in data:
        return jsonify({'status': 'error', 'message': 'Missing rating'}), 400
        
    vendor = VendorProfile.query.get(vendor_id)
    if not vendor:
        return jsonify({'status': 'error', 'message': 'Vendor not found'}), 404
        
    user_id = current_user['user_id'] if isinstance(current_user, dict) else current_user.id
        
    existing_feedback = VendorFeedback.query.filter_by(vendor_id=vendor_id, user_id=user_id).first()
    if existing_feedback:
        return jsonify({'status': 'error', 'message': 'You have already reviewed this vendor.'}), 400
        
    feedback = VendorFeedback(
        vendor_id=vendor_id,
        user_id=user_id,
        rating=float(data['rating']),
        comment=data.get('comment', '')
    )
    
    db.session.add(feedback)
    
    # Update average rating
    all_feedbacks = VendorFeedback.query.filter_by(vendor_id=vendor_id).all()
    total_ratings = sum(f.rating for f in all_feedbacks) + feedback.rating
    vendor.rating = total_ratings / (len(all_feedbacks) + 1)
    
    db.session.commit()
    
    return jsonify({'status': 'success', 'message': 'Feedback submitted successfully'}), 201

@procurement_bp.route('/vendors/<int:vendor_id>/contact', methods=['POST'])
@token_required
def contact_vendor(current_user, vendor_id):
    from backend.models.procurement import ContactRequest, VendorProfile
    
    data = request.get_json()
    if not data or 'phone' not in data or 'message' not in data:
        return jsonify({'status': 'error', 'message': 'Missing phone or message'}), 400
        
    vendor = VendorProfile.query.get(vendor_id)
    if not vendor:
        return jsonify({'status': 'error', 'message': 'Vendor not found'}), 404
        
    user_id = current_user['user_id'] if isinstance(current_user, dict) else current_user.id
        
    contact = ContactRequest(
        vendor_id=vendor_id,
        user_id=user_id,
        phone=data['phone'],
        message=data['message']
    )
    
    db.session.add(contact)
    db.session.commit()
    
    return jsonify({'status': 'success', 'message': 'Contact request sent successfully'}), 201

@procurement_bp.route('/vendor/dashboard', methods=['GET'])
@token_required
def vendor_dashboard(current_user):
    from backend.models.procurement import VendorProfile, ProcurementItem, VendorFeedback, ContactRequest
    
    if current_user['role'] != 'shopkeeper':
        return jsonify({'status': 'error', 'message': 'Unauthorized'}), 403
        
    vendor = VendorProfile.query.filter_by(user_id=current_user['user_id']).first()
    if not vendor:
        return jsonify({'status': 'error', 'message': 'Vendor profile not found'}), 404
        
    items = ProcurementItem.query.filter_by(vendor_id=vendor.id).all()
    feedbacks = VendorFeedback.query.filter_by(vendor_id=vendor.id).order_by(VendorFeedback.created_at.desc()).all()
    contacts = ContactRequest.query.filter_by(vendor_id=vendor.id).order_by(ContactRequest.created_at.desc()).all()
    
    return jsonify({
        'status': 'success',
        'data': {
            'vendor': {
                'company_name': vendor.company_name,
                'rating': vendor.rating,
                'is_verified': vendor.is_verified
            },
            'items': [
                {'id': i.id, 'name': i.name, 'category': i.category, 'base_price': i.base_price, 'image_url': i.image_url} for i in items
            ],
            'feedbacks': [
                {'rating': f.rating, 'comment': f.comment, 'date': f.created_at.isoformat()} for f in feedbacks
            ],
            'contacts': [
                {'phone': c.phone, 'message': c.message, 'date': c.created_at.isoformat()} for c in contacts
            ]
        }
    }), 200
