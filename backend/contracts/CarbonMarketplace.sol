// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./CarbonCredit.sol";

contract CarbonMarketplace is ReentrancyGuard, Ownable, Pausable {
    CarbonCredit public carbonCreditToken;
    
    // Marketplace structures
    struct Listing {
        uint256 listingId;
        address seller;
        uint256 amount; // Amount of carbon credits (in wei-like units)
        uint256 pricePerCredit; // Price per credit in wei
        uint256 projectId;
        bool isActive;
        uint256 createdAt;
        uint256 expiresAt;
        string listingType; // "fixed", "auction", "bulk"
    }

    struct Auction {
        uint256 auctionId;
        uint256 listingId;
        address seller;
        uint256 amount;
        uint256 startingPrice;
        uint256 currentBid;
        address currentBidder;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        bool isFinalized;
        uint256 bidIncrement;
    }

    struct Bid {
        address bidder;
        uint256 amount;
        uint256 timestamp;
    }

    // Storage
    mapping(uint256 => Listing) public listings;
    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => Bid[]) public auctionBids;
    mapping(address => uint256[]) public userListings;
    mapping(address => uint256[]) public userPurchases;
    
    uint256 public nextListingId = 1;
    uint256 public nextAuctionId = 1;
    uint256 public marketplaceFeePercent = 250; // 2.5% (basis points)
    uint256 public totalVolumeTraded;
    uint256 public totalCreditsTraded;

    // Events
    event ListingCreated(uint256 indexed listingId, address indexed seller, uint256 amount, uint256 pricePerCredit);
    event ListingCancelled(uint256 indexed listingId, address indexed seller);
    event CreditsPurchased(uint256 indexed listingId, address indexed buyer, address indexed seller, uint256 amount, uint256 totalPrice);
    event AuctionCreated(uint256 indexed auctionId, uint256 indexed listingId, uint256 startingPrice, uint256 endTime);
    event BidPlaced(uint256 indexed auctionId, address indexed bidder, uint256 bidAmount);
    event AuctionFinalized(uint256 indexed auctionId, address indexed winner, uint256 finalPrice);
    event FeeUpdated(uint256 oldFee, uint256 newFee);

    constructor(address _carbonCreditToken, address _owner) Ownable(_owner) {
        carbonCreditToken = CarbonCredit(_carbonCreditToken);
    }

    /**
     * @dev Create a fixed-price listing
     */
    function createListing(
        uint256 _amount,
        uint256 _pricePerCredit,
        uint256 _projectId,
        uint256 _durationDays
    ) external nonReentrant whenNotPaused returns (uint256) {
        require(_amount > 0, "Amount must be greater than 0");
        require(_pricePerCredit > 0, "Price must be greater than 0");
        require(carbonCreditToken.balanceOf(msg.sender) >= _amount, "Insufficient credits");
        
        // Transfer credits to marketplace (escrow)
        carbonCreditToken.transferFrom(msg.sender, address(this), _amount);
        
        uint256 listingId = nextListingId++;
        
        listings[listingId] = Listing({
            listingId: listingId,
            seller: msg.sender,
            amount: _amount,
            pricePerCredit: _pricePerCredit,
            projectId: _projectId,
            isActive: true,
            createdAt: block.timestamp,
            expiresAt: block.timestamp + (_durationDays * 1 days),
            listingType: "fixed"
        });
        
        userListings[msg.sender].push(listingId);
        
        emit ListingCreated(listingId, msg.sender, _amount, _pricePerCredit);
        return listingId;
    }

    /**
     * @dev Purchase carbon credits from a listing
     */
    function purchaseCredits(uint256 _listingId, uint256 _amount) external payable nonReentrant whenNotPaused {
        Listing storage listing = listings[_listingId];
        
        require(listing.isActive, "Listing not active");
        require(block.timestamp <= listing.expiresAt, "Listing expired");
        require(_amount <= listing.amount, "Insufficient credits available");
        
        uint256 totalPrice = (_amount * listing.pricePerCredit) / 1e18;
        require(msg.value >= totalPrice, "Insufficient payment");
        
        // Calculate marketplace fee
        uint256 fee = (totalPrice * marketplaceFeePercent) / 10000;
        uint256 sellerAmount = totalPrice - fee;
        
        // Update listing
        listing.amount -= _amount;
        if (listing.amount == 0) {
            listing.isActive = false;
        }
        
        // Transfer credits to buyer
        carbonCreditToken.transfer(msg.sender, _amount);
        
        // Transfer payment to seller
        payable(listing.seller).transfer(sellerAmount);
        
        // Refund excess payment
        if (msg.value > totalPrice) {
            payable(msg.sender).transfer(msg.value - totalPrice);
        }
        
        // Update tracking
        userPurchases[msg.sender].push(_listingId);
        totalVolumeTraded += totalPrice;
        totalCreditsTraded += _amount;
        
        emit CreditsPurchased(_listingId, msg.sender, listing.seller, _amount, totalPrice);
    }

    /**
     * @dev Create an auction for carbon credits
     */
    function createAuction(
        uint256 _amount,
        uint256 _startingPrice,
        uint256 _projectId,
        uint256 _durationHours,
        uint256 _bidIncrement
    ) external nonReentrant whenNotPaused returns (uint256) {
        require(_amount > 0, "Amount must be greater than 0");
        require(_startingPrice > 0, "Starting price must be greater than 0");
        require(carbonCreditToken.balanceOf(msg.sender) >= _amount, "Insufficient credits");
        
        // Transfer credits to marketplace (escrow)
        carbonCreditToken.transferFrom(msg.sender, address(this), _amount);
        
        // Create listing
        uint256 listingId = nextListingId++;
        listings[listingId] = Listing({
            listingId: listingId,
            seller: msg.sender,
            amount: _amount,
            pricePerCredit: _startingPrice,
            projectId: _projectId,
            isActive: true,
            createdAt: block.timestamp,
            expiresAt: block.timestamp + (_durationHours * 1 hours),
            listingType: "auction"
        });
        
        // Create auction
        uint256 auctionId = nextAuctionId++;
        auctions[auctionId] = Auction({
            auctionId: auctionId,
            listingId: listingId,
            seller: msg.sender,
            amount: _amount,
            startingPrice: _startingPrice,
            currentBid: 0,
            currentBidder: address(0),
            startTime: block.timestamp,
            endTime: block.timestamp + (_durationHours * 1 hours),
            isActive: true,
            isFinalized: false,
            bidIncrement: _bidIncrement
        });
        
        userListings[msg.sender].push(listingId);
        
        emit ListingCreated(listingId, msg.sender, _amount, _startingPrice);
        emit AuctionCreated(auctionId, listingId, _startingPrice, auctions[auctionId].endTime);
        
        return auctionId;
    }

    /**
     * @dev Place a bid on an auction
     */
    function placeBid(uint256 _auctionId) external payable nonReentrant whenNotPaused {
        Auction storage auction = auctions[_auctionId];
        
        require(auction.isActive, "Auction not active");
        require(block.timestamp <= auction.endTime, "Auction ended");
        require(msg.sender != auction.seller, "Seller cannot bid");
        
        uint256 minBid = auction.currentBid > 0 
            ? auction.currentBid + auction.bidIncrement 
            : auction.startingPrice;
        
        require(msg.value >= minBid, "Bid too low");
        
        // Refund previous bidder
        if (auction.currentBidder != address(0)) {
            payable(auction.currentBidder).transfer(auction.currentBid);
        }
        
        // Update auction
        auction.currentBid = msg.value;
        auction.currentBidder = msg.sender;
        
        // Record bid
        auctionBids[_auctionId].push(Bid({
            bidder: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp
        }));
        
        emit BidPlaced(_auctionId, msg.sender, msg.value);
    }

    /**
     * @dev Finalize an auction
     */
    function finalizeAuction(uint256 _auctionId) external nonReentrant {
        Auction storage auction = auctions[_auctionId];
        
        require(auction.isActive, "Auction not active");
        require(block.timestamp > auction.endTime, "Auction still active");
        require(!auction.isFinalized, "Auction already finalized");
        
        auction.isActive = false;
        auction.isFinalized = true;
        
        // Update corresponding listing
        listings[auction.listingId].isActive = false;
        
        if (auction.currentBidder != address(0)) {
            // Calculate marketplace fee
            uint256 fee = (auction.currentBid * marketplaceFeePercent) / 10000;
            uint256 sellerAmount = auction.currentBid - fee;
            
            // Transfer credits to winner
            carbonCreditToken.transfer(auction.currentBidder, auction.amount);
            
            // Transfer payment to seller
            payable(auction.seller).transfer(sellerAmount);
            
            // Update tracking
            userPurchases[auction.currentBidder].push(auction.listingId);
            totalVolumeTraded += auction.currentBid;
            totalCreditsTraded += auction.amount;
            
            emit AuctionFinalized(_auctionId, auction.currentBidder, auction.currentBid);
        } else {
            // No bids - return credits to seller
            carbonCreditToken.transfer(auction.seller, auction.amount);
            emit AuctionFinalized(_auctionId, address(0), 0);
        }
    }

    /**
     * @dev Cancel a listing (only by seller)
     */
    function cancelListing(uint256 _listingId) external nonReentrant {
        Listing storage listing = listings[_listingId];
        
        require(listing.seller == msg.sender, "Only seller can cancel");
        require(listing.isActive, "Listing not active");
        
        listing.isActive = false;
        
        // Return credits to seller
        carbonCreditToken.transfer(listing.seller, listing.amount);
        
        emit ListingCancelled(_listingId, msg.sender);
    }

    /**
     * @dev Get active listings
     */
    function getActiveListing(uint256 _listingId) external view returns (Listing memory) {
        return listings[_listingId];
    }

    /**
     * @dev Get auction details
     */
    function getAuction(uint256 _auctionId) external view returns (Auction memory) {
        return auctions[_auctionId];
    }

    /**
     * @dev Get auction bids
     */
    function getAuctionBids(uint256 _auctionId) external view returns (Bid[] memory) {
        return auctionBids[_auctionId];
    }

    /**
     * @dev Update marketplace fee (only owner)
     */
    function updateMarketplaceFee(uint256 _newFeePercent) external onlyOwner {
        require(_newFeePercent <= 1000, "Fee cannot exceed 10%");
        uint256 oldFee = marketplaceFeePercent;
        marketplaceFeePercent = _newFeePercent;
        emit FeeUpdated(oldFee, _newFeePercent);
    }

    /**
     * @dev Withdraw marketplace fees (only owner)
     */
    function withdrawFees() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No fees to withdraw");
        payable(owner()).transfer(balance);
    }

    /**
     * @dev Emergency pause
     */
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Get marketplace statistics
     */
    function getMarketplaceStats() external view returns (
        uint256 totalListings,
        uint256 totalAuctions,
        uint256 totalVolume,
        uint256 totalCredits,
        uint256 feePercent
    ) {
        return (
            nextListingId - 1,
            nextAuctionId - 1,
            totalVolumeTraded,
            totalCreditsTraded,
            marketplaceFeePercent
        );
    }
}

