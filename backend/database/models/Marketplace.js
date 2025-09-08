const db = require('../database');

class Marketplace {
    /**
     * Create a new marketplace listing
     */
    static async createListing(listingData) {
        const {
            listing_id,
            seller_address,
            project_id,
            amount,
            price_per_credit,
            listing_type,
            currency,
            expiry_date,
            listing_hash
        } = listingData;

        const total_value = amount * price_per_credit;

        const query = `
            INSERT INTO marketplace_listings 
            (listing_id, seller_address, project_id, amount, price_per_credit, 
             listing_type, currency, expiry_date, total_value, listing_hash, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_TIMESTAMP)
            RETURNING *
        `;

        const values = [
            listing_id, seller_address, project_id, amount, price_per_credit,
            listing_type, currency, expiry_date, total_value, listing_hash
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Get listing by ID
     */
    static async getListingById(listing_id) {
        const query = `
            SELECT ml.*, cp.project_name, cp.project_type, cp.verification_standard, 
                   cp.vintage_year, sp.company_name as seller_name
            FROM marketplace_listings ml
            LEFT JOIN carbon_projects cp ON ml.project_id = cp.id
            LEFT JOIN sme_profiles sp ON ml.seller_address = sp.company_address
            WHERE ml.listing_id = $1
        `;
        const result = await db.query(query, [listing_id]);
        return result.rows[0];
    }

    /**
     * Get active listings
     */
    static async getActiveListings(filters = {}, limit = 50, offset = 0) {
        let query = `
            SELECT ml.*, cp.project_name, cp.project_type, cp.verification_standard, 
                   cp.vintage_year, cp.location, sp.company_name as seller_name
            FROM marketplace_listings ml
            LEFT JOIN carbon_projects cp ON ml.project_id = cp.id
            LEFT JOIN sme_profiles sp ON ml.seller_address = sp.company_address
            WHERE ml.is_active = true
        `;
        let values = [];
        let paramCount = 1;

        // Add filters
        if (filters.listing_type) {
            query += ` AND ml.listing_type = $${paramCount}`;
            values.push(filters.listing_type);
            paramCount++;
        }

        if (filters.project_type) {
            query += ` AND cp.project_type = $${paramCount}`;
            values.push(filters.project_type);
            paramCount++;
        }

        if (filters.verification_standard) {
            query += ` AND cp.verification_standard = $${paramCount}`;
            values.push(filters.verification_standard);
            paramCount++;
        }

        if (filters.vintage_year) {
            query += ` AND cp.vintage_year = $${paramCount}`;
            values.push(filters.vintage_year);
            paramCount++;
        }

        if (filters.min_price) {
            query += ` AND ml.price_per_credit >= $${paramCount}`;
            values.push(filters.min_price);
            paramCount++;
        }

        if (filters.max_price) {
            query += ` AND ml.price_per_credit <= $${paramCount}`;
            values.push(filters.max_price);
            paramCount++;
        }

        if (filters.currency) {
            query += ` AND ml.currency = $${paramCount}`;
            values.push(filters.currency);
            paramCount++;
        }

        // Exclude expired listings
        query += ` AND (ml.expiry_date IS NULL OR ml.expiry_date > NOW())`;

        query += ` ORDER BY ml.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        values.push(limit, offset);

        const result = await db.query(query, values);
        return result.rows;
    }

    /**
     * Get listings by seller
     */
    static async getListingsBySeller(seller_address, limit = 50, offset = 0) {
        const query = `
            SELECT ml.*, cp.project_name, cp.project_type, cp.verification_standard, 
                   cp.vintage_year
            FROM marketplace_listings ml
            LEFT JOIN carbon_projects cp ON ml.project_id = cp.id
            WHERE ml.seller_address = $1
            ORDER BY ml.created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [seller_address, limit, offset]);
        return result.rows;
    }

    /**
     * Update listing status
     */
    static async updateListingStatus(listing_id, is_active) {
        const query = `
            UPDATE marketplace_listings 
            SET is_active = $1, updated_at = CURRENT_TIMESTAMP
            WHERE listing_id = $2
            RETURNING *
        `;
        const result = await db.query(query, [is_active, listing_id]);
        return result.rows[0];
    }

    /**
     * Update listing amount (partial purchases)
     */
    static async updateListingAmount(listing_id, new_amount) {
        const query = `
            UPDATE marketplace_listings 
            SET amount = $1, updated_at = CURRENT_TIMESTAMP
            WHERE listing_id = $2
            RETURNING *
        `;
        const result = await db.query(query, [new_amount, listing_id]);
        return result.rows[0];
    }

    /**
     * Record a transaction
     */
    static async recordTransaction(transactionData) {
        const {
            transaction_hash,
            listing_id,
            buyer_address,
            seller_address,
            project_id,
            amount,
            price_per_credit,
            total_price,
            marketplace_fee,
            transaction_type,
            status,
            block_number,
            gas_used,
            gas_price
        } = transactionData;

        const query = `
            INSERT INTO carbon_transactions 
            (transaction_hash, listing_id, buyer_address, seller_address, project_id,
             amount, price_per_credit, total_price, marketplace_fee, transaction_type,
             status, block_number, gas_used, gas_price)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            RETURNING *
        `;

        const values = [
            transaction_hash, listing_id, buyer_address, seller_address, project_id,
            amount, price_per_credit, total_price, marketplace_fee, transaction_type,
            status, block_number, gas_used, gas_price
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Update transaction status
     */
    static async updateTransactionStatus(transaction_hash, status) {
        const query = `
            UPDATE carbon_transactions 
            SET status = $1
            WHERE transaction_hash = $2
            RETURNING *
        `;
        const result = await db.query(query, [status, transaction_hash]);
        return result.rows[0];
    }

    /**
     * Get transaction by hash
     */
    static async getTransactionByHash(transaction_hash) {
        const query = `
            SELECT ct.*, cp.project_name, cp.project_type,
                   seller.company_name as seller_name,
                   buyer.company_name as buyer_name
            FROM carbon_transactions ct
            LEFT JOIN carbon_projects cp ON ct.project_id = cp.id
            LEFT JOIN sme_profiles seller ON ct.seller_address = seller.company_address
            LEFT JOIN sme_profiles buyer ON ct.buyer_address = buyer.company_address
            WHERE ct.transaction_hash = $1
        `;
        const result = await db.query(query, [transaction_hash]);
        return result.rows[0];
    }

    /**
     * Get transactions by user (buyer or seller)
     */
    static async getTransactionsByUser(user_address, limit = 50, offset = 0) {
        const query = `
            SELECT ct.*, cp.project_name, cp.project_type, cp.verification_standard,
                   CASE 
                       WHEN ct.buyer_address = $1 THEN 'purchase'
                       WHEN ct.seller_address = $1 THEN 'sale'
                   END as transaction_role
            FROM carbon_transactions ct
            LEFT JOIN carbon_projects cp ON ct.project_id = cp.id
            WHERE ct.buyer_address = $1 OR ct.seller_address = $1
            ORDER BY ct.created_at DESC 
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [user_address, limit, offset]);
        return result.rows;
    }

    /**
     * Create auction
     */
    static async createAuction(auctionData) {
        const {
            auction_id,
            listing_id,
            seller_address,
            project_id,
            amount,
            starting_price,
            bid_increment,
            start_time,
            end_time
        } = auctionData;

        const query = `
            INSERT INTO carbon_auctions 
            (auction_id, listing_id, seller_address, project_id, amount,
             starting_price, bid_increment, start_time, end_time)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `;

        const values = [
            auction_id, listing_id, seller_address, project_id, amount,
            starting_price, bid_increment, start_time, end_time
        ];

        const result = await db.query(query, values);
        return result.rows[0];
    }

    /**
     * Get auction by ID
     */
    static async getAuctionById(auction_id) {
        const query = `
            SELECT ca.*, cp.project_name, cp.project_type, cp.verification_standard,
                   cp.vintage_year, sp.company_name as seller_name
            FROM carbon_auctions ca
            LEFT JOIN carbon_projects cp ON ca.project_id = cp.id
            LEFT JOIN sme_profiles sp ON ca.seller_address = sp.company_address
            WHERE ca.auction_id = $1
        `;
        const result = await db.query(query, [auction_id]);
        return result.rows[0];
    }

    /**
     * Get active auctions
     */
    static async getActiveAuctions(limit = 50, offset = 0) {
        const query = `
            SELECT ca.*, cp.project_name, cp.project_type, cp.verification_standard,
                   cp.vintage_year, sp.company_name as seller_name,
                   EXTRACT(EPOCH FROM (ca.end_time - NOW())) as seconds_remaining
            FROM carbon_auctions ca
            LEFT JOIN carbon_projects cp ON ca.project_id = cp.id
            LEFT JOIN sme_profiles sp ON ca.seller_address = sp.company_address
            WHERE ca.is_active = true AND ca.end_time > NOW()
            ORDER BY ca.end_time ASC 
            LIMIT $1 OFFSET $2
        `;
        const result = await db.query(query, [limit, offset]);
        return result.rows;
    }

    /**
     * Place bid
     */
    static async placeBid(bidData) {
        const {
            auction_id,
            bidder_address,
            bid_amount,
            bid_hash
        } = bidData;

        // First, update the auction with new current bid
        const updateAuctionQuery = `
            UPDATE carbon_auctions 
            SET current_bid = $1, current_bidder = $2
            WHERE auction_id = $3
            RETURNING *
        `;

        // Then, record the bid
        const recordBidQuery = `
            INSERT INTO auction_bids 
            (auction_id, bidder_address, bid_amount, bid_hash)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;

        // Mark previous bids as non-winning
        const updatePreviousBidsQuery = `
            UPDATE auction_bids 
            SET is_winning_bid = false 
            WHERE auction_id = $1
        `;

        // Mark new bid as winning
        const markWinningBidQuery = `
            UPDATE auction_bids 
            SET is_winning_bid = true 
            WHERE auction_id = $1 AND bidder_address = $2 AND bid_amount = $3
        `;

        try {
            await db.query('BEGIN');
            
            const auctionResult = await db.query(updateAuctionQuery, [bid_amount, bidder_address, auction_id]);
            const bidResult = await db.query(recordBidQuery, [auction_id, bidder_address, bid_amount, bid_hash]);
            await db.query(updatePreviousBidsQuery, [auction_id]);
            await db.query(markWinningBidQuery, [auction_id, bidder_address, bid_amount]);
            
            await db.query('COMMIT');
            
            return {
                auction: auctionResult.rows[0],
                bid: bidResult.rows[0]
            };
        } catch (error) {
            await db.query('ROLLBACK');
            throw error;
        }
    }

    /**
     * Get auction bids
     */
    static async getAuctionBids(auction_id, limit = 50, offset = 0) {
        const query = `
            SELECT ab.*, sp.company_name as bidder_name
            FROM auction_bids ab
            LEFT JOIN sme_profiles sp ON ab.bidder_address = sp.company_address
            WHERE ab.auction_id = $1
            ORDER BY ab.bid_amount DESC, ab.created_at DESC
            LIMIT $2 OFFSET $3
        `;
        const result = await db.query(query, [auction_id, limit, offset]);
        return result.rows;
    }

    /**
     * Finalize auction
     */
    static async finalizeAuction(auction_id, winner_address, final_price) {
        const query = `
            UPDATE carbon_auctions 
            SET is_active = false, is_finalized = true, 
                winner_address = $1, final_price = $2
            WHERE auction_id = $3
            RETURNING *
        `;
        const result = await db.query(query, [winner_address, final_price, auction_id]);
        return result.rows[0];
    }

    /**
     * Get marketplace statistics
     */
    static async getMarketplaceStats() {
        const query = `
            SELECT 
                -- Listings stats
                (SELECT COUNT(*) FROM marketplace_listings WHERE is_active = true) as active_listings,
                (SELECT COUNT(*) FROM marketplace_listings) as total_listings,
                
                -- Auction stats
                (SELECT COUNT(*) FROM carbon_auctions WHERE is_active = true) as active_auctions,
                (SELECT COUNT(*) FROM carbon_auctions) as total_auctions,
                
                -- Transaction stats
                (SELECT COUNT(*) FROM carbon_transactions WHERE status = 'confirmed') as confirmed_transactions,
                (SELECT SUM(total_price) FROM carbon_transactions WHERE status = 'confirmed') as total_volume,
                (SELECT SUM(amount) FROM carbon_transactions WHERE status = 'confirmed') as total_credits_traded,
                (SELECT AVG(price_per_credit) FROM carbon_transactions WHERE status = 'confirmed') as avg_price,
                
                -- Market activity (last 24 hours)
                (SELECT COUNT(*) FROM carbon_transactions WHERE status = 'confirmed' AND created_at > NOW() - INTERVAL '24 hours') as transactions_24h,
                (SELECT SUM(total_price) FROM carbon_transactions WHERE status = 'confirmed' AND created_at > NOW() - INTERVAL '24 hours') as volume_24h,
                
                -- Current market data
                (SELECT MIN(price_per_credit) FROM marketplace_listings WHERE is_active = true) as min_price,
                (SELECT MAX(price_per_credit) FROM marketplace_listings WHERE is_active = true) as max_price
        `;
        const result = await db.query(query);
        return result.rows[0];
    }

    /**
     * Get price trends
     */
    static async getPriceTrends(days = 30) {
        const query = `
            SELECT 
                DATE(created_at) as trade_date,
                COUNT(*) as transactions,
                SUM(amount) as volume,
                AVG(price_per_credit) as avg_price,
                MIN(price_per_credit) as min_price,
                MAX(price_per_credit) as max_price
            FROM carbon_transactions 
            WHERE status = 'confirmed' 
            AND created_at > NOW() - INTERVAL '${days} days'
            GROUP BY DATE(created_at)
            ORDER BY trade_date ASC
        `;
        const result = await db.query(query);
        return result.rows;
    }

    /**
     * Search marketplace
     */
    static async searchMarketplace(searchTerm, filters = {}, limit = 50, offset = 0) {
        let query = `
            SELECT ml.*, cp.project_name, cp.project_type, cp.verification_standard,
                   cp.vintage_year, cp.location, sp.company_name as seller_name
            FROM marketplace_listings ml
            LEFT JOIN carbon_projects cp ON ml.project_id = cp.id
            LEFT JOIN sme_profiles sp ON ml.seller_address = sp.company_address
            WHERE ml.is_active = true
            AND (cp.project_name ILIKE $1 OR cp.project_type ILIKE $1 OR cp.location ILIKE $1)
        `;
        let values = [`%${searchTerm}%`];
        let paramCount = 2;

        // Add filters (similar to getActiveListings)
        if (filters.listing_type) {
            query += ` AND ml.listing_type = $${paramCount}`;
            values.push(filters.listing_type);
            paramCount++;
        }

        if (filters.project_type) {
            query += ` AND cp.project_type = $${paramCount}`;
            values.push(filters.project_type);
            paramCount++;
        }

        if (filters.verification_standard) {
            query += ` AND cp.verification_standard = $${paramCount}`;
            values.push(filters.verification_standard);
            paramCount++;
        }

        if (filters.vintage_year) {
            query += ` AND cp.vintage_year = $${paramCount}`;
            values.push(filters.vintage_year);
            paramCount++;
        }

        query += ` ORDER BY ml.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        values.push(limit, offset);

        const result = await db.query(query, values);
        return result.rows;
    }

    /**
     * Get ending soon auctions
     */
    static async getEndingSoonAuctions(hours = 24, limit = 10) {
        const query = `
            SELECT ca.*, cp.project_name, cp.project_type, sp.company_name as seller_name,
                   EXTRACT(EPOCH FROM (ca.end_time - NOW())) as seconds_remaining
            FROM carbon_auctions ca
            LEFT JOIN carbon_projects cp ON ca.project_id = cp.id
            LEFT JOIN sme_profiles sp ON ca.seller_address = sp.company_address
            WHERE ca.is_active = true 
            AND ca.end_time BETWEEN NOW() AND NOW() + INTERVAL '${hours} hours'
            ORDER BY ca.end_time ASC
            LIMIT $1
        `;
        const result = await db.query(query, [limit]);
        return result.rows;
    }
}

module.exports = Marketplace;

